import { z } from 'zod';

export const subscribeSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
});

export type SubscribePayload = z.infer<typeof subscribeSchema>;
