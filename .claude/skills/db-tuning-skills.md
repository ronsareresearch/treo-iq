# Skill: Advanced DB Tuning & Relational Patterns

## Indexing for Tweet Tracking
To support the "Public Figure" dashboard, we use **Composite Indexes**:
- `CREATE INDEX idx_tweets_author_date ON tweets (author_id, created_at DESC);`
- This allows the UI to fetch the latest tweets for a specific person instantly.

## JSONB for Metadata
Since X API often adds new fields, we store the raw tweet response in a `JSONB` column.
- Use **GIN Indexes** on JSONB columns to allow searching within the raw tweet data.

## Real-time Pub/Sub
- When a new tweet is inserted, use a **PostgreSQL Trigger** or **Redis Pub/Sub** to notify the Frontend via the **Fullstack Lead**.