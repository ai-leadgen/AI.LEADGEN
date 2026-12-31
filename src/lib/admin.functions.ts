import { createServerFn } from '@tanstack/react-start';
import { getRequestHeader } from '@tanstack/react-start/server';
import { z } from 'zod';
import { industries } from './content';
import { isAdminCaller, listMembers, loadDashboard, openDashboard, runAction } from './admin.server';

const token = z.string().max(200).optional();
const id = z.string().uuid();
const short = (max: number) => z.string().trim().min(1).max(max);
const actionSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('memberStatus'), userId: id, status: z.enum(['active', 'vip', 'suspended']) }),
  z.object({ type: z.literal('leadAdd'), ind: z.enum(industries), source: short(60), title: short(160), pain: short(500), insight: short(600), opener: short(1200) }),
  z.object({ type: z.literal('leadDelete'), id: z.number().int().positive() }),
  z.object({ type: z.literal('retention'), autoCleanup: z.boolean(), ticketDays: z.number().int().min(1).max(3650), attemptDays: z.number().int().min(1).max(3650) }),
  z.object({ type: z.literal('finance'), monthlyCost: z.number().min(0).max(100_000_000) }),
  z.object({ type: z.literal('ticketReply'), id, reply: short(4000) }),
  z.object({ type: z.literal('ticketStatus'), id, status: z.enum(['open', 'resolved']) }),
  z.object({ type: z.literal('categoryAdd'), name: short(60) }),
  z.object({ type: z.literal('categorySet'), id, name: short(60), active: z.boolean() }),
  z.object({ type: z.literal('categoryDelete'), id }),
  z.object({ type: z.literal('announcementSave'), id: id.optional(), body: short(300), published: z.boolean() }),
  z.object({ type: z.literal('announcementDelete'), id }),
]);
export type AdminAction = z.infer<typeof actionSchema>;

// Every admin call re-checks the caller: a footer-lock pass or a signed-in owner. Nothing is returned otherwise.
const allowed = (pass: string | undefined) => isAdminCaller(pass, getRequestHeader('authorization'));

export const openAdminDashboard = createServerFn({ method: 'POST' })
  .inputValidator((data) => z.object({ password: z.string().min(1).max(200) }).parse(data))
  .handler(async ({ data }) => openDashboard(data.password, getRequestHeader('cf-connecting-ip') ?? 'none'));

export const loadAdmin = createServerFn({ method: 'POST' })
  .inputValidator(data => z.object({ token }).parse(data))
  .handler(async ({ data }) => await allowed(data.token) ? { status: 'ok' as const, data: await loadDashboard() } : { status: 'denied' as const });

export const adminMembers = createServerFn({ method: 'POST' })
  .inputValidator(data => z.object({ token, search: z.string().trim().max(80), page: z.number().int().min(0).max(10_000) }).parse(data))
  .handler(async ({ data }) => await allowed(data.token) ? { status: 'ok' as const, ...(await listMembers(data.search, data.page)) } : { status: 'denied' as const });

export const adminAct = createServerFn({ method: 'POST' })
  .inputValidator(data => z.object({ token, action: actionSchema }).parse(data))
  .handler(async ({ data }) => !(await allowed(data.token)) ? { status: 'denied' as const } : { status: await runAction(data.action) ? 'ok' as const : 'error' as const });
