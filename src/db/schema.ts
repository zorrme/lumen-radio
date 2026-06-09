import {
  pgTable,
  serial,
  text,
  smallint,
  timestamp,
  uniqueIndex,
  index,
} from 'drizzle-orm/pg-core';

export const subscribers = pgTable('subscribers', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const ratings = pgTable(
  'ratings',
  {
    id: serial('id').primaryKey(),
    userId: text('user_id').notNull(),
    songKey: text('song_key').notNull(),
    artist: text('artist').notNull(),
    title: text('title').notNull(),
    vote: smallint('vote').notNull(), // 1 = up, -1 = down
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => ({
    uniqUserSong: uniqueIndex('uniq_user_song').on(t.userId, t.songKey),
    songIdx: index('ratings_song_idx').on(t.songKey),
  }),
);

export type Subscriber = typeof subscribers.$inferSelect;
export type Rating = typeof ratings.$inferSelect;
