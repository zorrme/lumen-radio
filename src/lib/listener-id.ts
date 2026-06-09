import { createHash } from 'node:crypto';

const PEPPER = process.env.LR_FINGERPRINT_PEPPER ?? 'lumen-radio.v1';

export function getListenerFingerprint(req: Request): string {
  const h = req.headers;
  const ip =
    h.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    h.get('x-real-ip') ||
    h.get('cf-connecting-ip') ||
    'unknown';

  const parts = [
    `ip:${ip}`,
    `ua:${h.get('user-agent') ?? ''}`,
    `al:${h.get('accept-language') ?? ''}`,
    `ae:${h.get('accept-encoding') ?? ''}`,
    `cu:${h.get('sec-ch-ua') ?? ''}`,
    `cp:${h.get('sec-ch-ua-platform') ?? ''}`,
    `cm:${h.get('sec-ch-ua-mobile') ?? ''}`,
  ];

  return createHash('sha256').update(`${PEPPER}|${parts.join('|')}`).digest('hex');
}
