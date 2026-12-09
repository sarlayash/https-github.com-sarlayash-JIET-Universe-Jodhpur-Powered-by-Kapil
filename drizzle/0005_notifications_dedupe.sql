DROP INDEX IF EXISTS portal_notifications_once;--> statement-breakpoint
CREATE TABLE IF NOT EXISTS portal_automation_state (
    key TEXT PRIMARY KEY NOT NULL,
    value TEXT NOT NULL,
    updated_at INTEGER NOT NULL);
