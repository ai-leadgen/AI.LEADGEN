import { useEffect, useRef, useState } from 'react';
import { LoaderCircle } from 'lucide-react';

type Buttons = { render: (el: HTMLElement) => Promise<void>; close: () => Promise<void> };
type PayPalSdk = { Buttons: (options: { style?: Record<string, string>; createSubscription: () => Promise<string>; onApprove: (data: { subscriptionID?: string | null }) => Promise<void>; onCancel: () => void; onError: (error: unknown) => void }) => Buttons };
declare global { interface Window { paypal?: PayPalSdk } }

type Props = { create: () => Promise<string>; onApproved: (subscriptionId: string) => Promise<void>; onStopped: () => void; loadingLabel: string };

function loadSdk(): Promise<PayPalSdk> {
  if (window.paypal) return Promise.resolve(window.paypal);
  const clientId = import.meta.env['VITE_LOVABLE_CONNECTOR_PAYPAL_CLIENT_ID'];
  if (!clientId) return Promise.reject(new Error('PayPal is not connected'));
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(String(clientId))}&vault=true&intent=subscription&components=buttons`;
    script.onload = () => window.paypal ? resolve(window.paypal) : reject(new Error('PayPal failed to load'));
    script.onerror = () => { script.remove(); reject(new Error('PayPal failed to load')); };
    document.head.appendChild(script);
  });
}

/** PayPal's own button. The subscription is created and confirmed on the server; the member approves it in PayPal's window. */
export function PayPalSubscribeButton({ create, onApproved, onStopped, loadingLabel }: Props) {
  const holder = useRef<HTMLDivElement>(null);
  const handlers = useRef({ create, onApproved, onStopped });
  handlers.current = { create, onApproved, onStopped };
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let buttons: Buttons | undefined;
    let gone = false;
    loadSdk().then(async sdk => {
      if (gone || !holder.current) return;
      buttons = sdk.Buttons({
        style: { layout: 'vertical', label: 'subscribe', shape: 'rect' },
        createSubscription: () => handlers.current.create(),
        onApprove: async data => { if (data.subscriptionID) await handlers.current.onApproved(data.subscriptionID); else handlers.current.onStopped(); },
        onCancel: () => handlers.current.onStopped(),
        onError: () => handlers.current.onStopped(),
      });
      await buttons.render(holder.current);
      if (!gone) setReady(true);
    }).catch(() => { if (!gone) handlers.current.onStopped(); });
    return () => { gone = true; void buttons?.close().catch(() => undefined); };
  }, []);
  return <div className="paypal-holder" data-testid="paypal-button">
    {!ready && <p className="paypal-loading" role="status"><LoaderCircle className="spin" size={15} />{loadingLabel}</p>}
    <div ref={holder} />
  </div>;
}
