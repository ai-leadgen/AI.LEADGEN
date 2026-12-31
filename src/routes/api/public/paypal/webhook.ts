import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { refreshSubscription, verifyWebhook } from '@/lib/paypal.server';

const eventSchema = z.object({ id: z.string().min(1).max(100), event_type: z.string().max(100), resource: z.object({ id: z.string().optional(), billing_agreement_id: z.string().optional() }).passthrough() });

// PayPal calls this when a subscription starts, renews, fails or is cancelled.
export const Route = createFileRoute('/api/public/paypal/webhook')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const raw = await request.text();
        if (raw.length > 100_000 || !(await verifyWebhook(request.headers, raw))) return new Response('Invalid signature', { status: 400 });
        const parsed = eventSchema.safeParse(JSON.parse(raw));
        if (!parsed.success) return new Response('ignored');
        const event = parsed.data;
        const subscriptionId = event.event_type.startsWith('BILLING.SUBSCRIPTION.') ? event.resource.id : event.event_type === 'PAYMENT.SALE.COMPLETED' ? event.resource.billing_agreement_id : undefined;
        if (!subscriptionId) { console.log(`PayPal event skipped: ${event.event_type}`); return new Response('ignored'); }
        const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
        const seen = await supabaseAdmin.from('paypal_events').select('id').eq('id', event.id).maybeSingle();
        if (seen.error) return new Response('Try again', { status: 500 });
        if (seen.data) return new Response('ok');
        try {
          // Always store PayPal's current state, so late or out-of-order events cannot roll a subscription back.
          const saved = await refreshSubscription(subscriptionId);
          if (!saved) console.log(`PayPal event ${event.event_type} is not for a subscription of this app`);
        } catch (error) {
          console.error(error);
          return new Response('Try again', { status: 500 });
        }
        await supabaseAdmin.from('paypal_events').upsert({ id: event.id, event_type: event.event_type }, { onConflict: 'id', ignoreDuplicates: true });
        return new Response('ok');
      },
    },
  },
});
