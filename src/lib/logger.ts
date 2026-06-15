/**
 * Minimal, dependency-free structured logger for server code (API routes, db).
 *
 * - Production: one JSON object per line on stdout/stderr, which log collectors
 *   (CloudWatch, Loki, Datadog, etc.) can parse directly.
 * - Development: compact, human-readable lines.
 *
 * Level is read from LOG_LEVEL (debug | info | warn | error); defaults to
 * "debug" in development and "info" in production, so debug noise never ships.
 *
 * Use on the server only. Pass structured fields, not interpolated strings:
 *   logger.error('subscribe failed', { err, email });
 */

type Level = 'debug' | 'info' | 'warn' | 'error';

const WEIGHT: Record<Level, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

const isProd = process.env.NODE_ENV === 'production';

const configured = process.env.LOG_LEVEL as Level | undefined;
const threshold = WEIGHT[configured ?? (isProd ? 'info' : 'debug')] ?? WEIGHT.info;

type Fields = Record<string, unknown>;

function serializeError(err: Error): Fields {
  return { name: err.name, message: err.message, stack: err.stack };
}

/** Expand Error values into plain objects so they survive JSON.stringify. */
function normalize(fields?: Fields): Fields | undefined {
  if (!fields) return undefined;
  const out: Fields = {};
  for (const [key, value] of Object.entries(fields)) {
    out[key] = value instanceof Error ? serializeError(value) : value;
  }
  return out;
}

function emit(level: Level, msg: string, fields?: Fields): void {
  if (WEIGHT[level] < threshold) return;

  const data = normalize(fields);
  // warn/error -> stderr; debug/info -> stdout.
  const sink = WEIGHT[level] >= WEIGHT.warn ? console.error : console.log;

  if (isProd) {
    sink(JSON.stringify({ level, time: new Date().toISOString(), msg, ...data }));
  } else {
    sink(`${level.toUpperCase().padEnd(5)} ${msg}`, data ?? '');
  }
}

export const logger = {
  debug: (msg: string, fields?: Fields) => emit('debug', msg, fields),
  info: (msg: string, fields?: Fields) => emit('info', msg, fields),
  warn: (msg: string, fields?: Fields) => emit('warn', msg, fields),
  error: (msg: string, fields?: Fields) => emit('error', msg, fields),
};
