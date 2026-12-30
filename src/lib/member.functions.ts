import { createServerFn } from '@tanstack/react-start';
import { getRequestHeader } from '@tanstack/react-start/server';
import { z } from 'zod';
import { startMemberSignUp } from './member.server';

export const startSignUp = createServerFn({ method: 'POST' })
  .inputValidator((data) => z.object({ email: z.string().trim().toLowerCase().email().max(254), password: z.string().min(6).max(72) }).parse(data))
  .handler(async ({ data }) => startMemberSignUp(data.email, data.password, getRequestHeader('cf-connecting-ip') ?? 'none'));
