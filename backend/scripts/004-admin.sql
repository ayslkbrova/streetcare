BEGIN;

DO $$
BEGIN
  CREATE TYPE users_role_enum AS ENUM ('user', 'admin');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END;
$$;

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS role users_role_enum NOT NULL DEFAULT 'user',
  ADD COLUMN IF NOT EXISTS is_blocked boolean NOT NULL DEFAULT false;

ALTER TYPE shelters_status_enum ADD VALUE IF NOT EXISTS 'rejected';

ALTER TABLE shelters
  ADD COLUMN IF NOT EXISTS rejection_reason text NULL;

CREATE TABLE IF NOT EXISTS admin_actions (
  id SERIAL PRIMARY KEY,
  admin_id integer NULL REFERENCES users(id) ON DELETE SET NULL,
  action varchar(50) NOT NULL,
  target_type varchar(30) NOT NULL,
  target_id integer NOT NULL,
  details jsonb NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

COMMIT;
