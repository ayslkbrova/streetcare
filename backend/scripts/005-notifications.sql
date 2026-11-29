BEGIN;

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS notify_enabled boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS notify_location geography(Point, 4326),
  ADD COLUMN IF NOT EXISTS notify_radius_m integer NOT NULL DEFAULT 200;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'users_notify_radius_m_check'
      AND conrelid = 'users'::regclass
  ) THEN
    ALTER TABLE users
      ADD CONSTRAINT users_notify_radius_m_check
      CHECK (notify_radius_m BETWEEN 100 AND 5000);
  END IF;
END
$$;

CREATE INDEX IF NOT EXISTS idx_users_notify_location_gist
  ON users USING GIST (notify_location);

CREATE TABLE IF NOT EXISTS notifications (
  id SERIAL PRIMARY KEY,
  user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type varchar(40) NOT NULL,
  target_type varchar(30) NULL,
  target_id integer NULL,
  data jsonb NULL,
  read_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_read_created
  ON notifications (user_id, read_at, created_at DESC);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

COMMIT;
