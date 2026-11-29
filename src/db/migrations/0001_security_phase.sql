BEGIN;

ALTER TABLE IF EXISTS system_settings
  ADD COLUMN IF NOT EXISTS hero_banner_images jsonb DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS brand_theme varchar(50) DEFAULT 'teal',
  ADD COLUMN IF NOT EXISTS brand_primary_color varchar(50) DEFAULT '#207281',
  ADD COLUMN IF NOT EXISTS brand_heading_color varchar(50) DEFAULT '#0a2c3d',
  ADD COLUMN IF NOT EXISTS brand_background_color varchar(50) DEFAULT '#ffffff',
  ADD COLUMN IF NOT EXISTS brand_text_color varchar(50) DEFAULT '#212529',
  ADD COLUMN IF NOT EXISTS is_tracking_enabled boolean DEFAULT true,
  ADD COLUMN IF NOT EXISTS snapchat_pixel_id varchar(100),
  ADD COLUMN IF NOT EXISTS tiktok_pixel_id varchar(100),
  ADD COLUMN IF NOT EXISTS meta_pixel_id varchar(100),
  ADD COLUMN IF NOT EXISTS google_tag_id varchar(100),
  ADD COLUMN IF NOT EXISTS twitter_pixel_id varchar(100),
  ADD COLUMN IF NOT EXISTS brand_font varchar(50) DEFAULT 'aktiv',
  ADD COLUMN IF NOT EXISTS custom_font_url text,
  ADD COLUMN IF NOT EXISTS custom_font_name varchar(100);

ALTER TABLE IF EXISTS recruitment_countries
  ADD COLUMN IF NOT EXISTS price_muslim integer,
  ADD COLUMN IF NOT EXISTS price_non_muslim integer;

ALTER TABLE IF EXISTS agencies
  ADD COLUMN IF NOT EXISTS is_blocked boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS block_reason text;

ALTER TABLE IF EXISTS airports
  ADD COLUMN IF NOT EXISTS additional_price integer NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS campaign_leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name varchar(255) NOT NULL,
  phone varchar(25) NOT NULL,
  target_nationality varchar(100),
  profession varchar(100),
  city varchar(100),
  notes text,
  campaign_slug varchar(100) DEFAULT 'offer',
  status varchar(50) DEFAULT 'new' NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS security_rate_limits (
  key text PRIMARY KEY,
  count integer NOT NULL CHECK (count > 0),
  expires_at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS security_rate_limits_expires_idx ON security_rate_limits (expires_at);

CREATE TABLE IF NOT EXISTS worker_media (
  id uuid PRIMARY KEY,
  owner_id text REFERENCES users(id) ON DELETE SET NULL,
  category text NOT NULL CHECK (category IN ('personal-photos', 'standing-photos', 'passport-scans', 'worker-videos', 'contract-docs')),
  content_type text NOT NULL,
  bytes bigint NOT NULL CHECK (bytes BETWEEN 1 AND 52428800),
  created_at timestamptz NOT NULL DEFAULT now()
);

WITH reset_credentials AS (
  UPDATE accounts SET password = NULL, updated_at = now()
  WHERE provider_id = 'credential' AND password IS NOT NULL
    AND password !~ '^scrypt:[0-9a-f]{32}:[0-9a-f]{128}$'
  RETURNING user_id
)
DELETE FROM sessions WHERE user_id IN (SELECT user_id FROM reset_credentials);

COMMIT;
