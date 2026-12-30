import { createServerFn } from '@tanstack/react-start';
import { getRequestHeader } from '@tanstack/react-start/server';
import { z } from 'zod';
import { openDashboard } from './admin.server';

export const openAdminDashboard = createServerFn({ method: 'POST' })
  .inputValidator((data) => z.object({ password: z.string().min(1).max(200) }).parse(data))
  .handler(async ({ data }) => openDashboard(data.password, getRequestHeader('cf-connecting-ip') ?? 'none'));
