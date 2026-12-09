CREATE TABLE IF NOT EXISTS portal_notifications (
    id INTEGER PRIMARY KEY,
    uid TEXT NOT NULL REFERENCES portal_learners(uid),
    kind TEXT NOT NULL,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    read_at INTEGER);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS portal_notifications_recent ON portal_notifications(uid,created_at DESC);
