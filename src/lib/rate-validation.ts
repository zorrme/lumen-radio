import { z } from 'zod';

export const rateSchema = z.object({
  artist: z.string().trim().min(1).max(200),
  title: z.string().trim().min(1).max(200),
  vote: z.enum(['up', 'down']),
});

export type RatePayload = z.infer<typeof rateSchema>;
