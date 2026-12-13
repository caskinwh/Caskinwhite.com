CREATE TABLE newsletter_subscribers (
  email TEXT PRIMARY KEY NOT NULL,
  subscribed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
