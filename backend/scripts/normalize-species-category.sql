-- Run once in the Supabase SQL editor before restarting the backend.
BEGIN;

DO $$ BEGIN
  CREATE TYPE injured_animal_species_enum AS ENUM ('dog', 'cat', 'bird', 'other');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE lost_found_species_enum AS ENUM ('dog', 'cat', 'bird', 'other');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE posts_category_enum AS ENUM ('medical', 'food', 'shelter', 'sterilization', 'other');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE posts_language_enum AS ENUM ('az', 'en', 'ru');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE injured_animal_language_enum AS ENUM ('az', 'en', 'ru');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE lost_found_language_enum AS ENUM ('az', 'en', 'ru');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE shelters_language_enum AS ENUM ('az', 'en', 'ru');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
DECLARE
  species_column_type text;
BEGIN
  SELECT udt_name INTO species_column_type
  FROM information_schema.columns
  WHERE table_schema = current_schema()
    AND table_name = 'injured_animal'
    AND column_name = 'species';

  IF species_column_type = 'injured_animal_species_enum' THEN
    UPDATE injured_animal
    SET species = (
      CASE
        WHEN lower(btrim(species::text)) IN ('it', 'dog', 'собака') OR btrim(species::text) IN ('İt', 'İT') THEN 'dog'
        WHEN lower(btrim(species::text)) IN ('pişik', 'pisik', 'cat', 'кошка') OR btrim(species::text) IN ('Pişik', 'PİŞİK') THEN 'cat'
        WHEN species::text IN ('dog', 'cat', 'bird', 'other') THEN species::text
        ELSE 'other'
      END
    )::injured_animal_species_enum
    WHERE species IS NOT NULL;
  ELSE
    UPDATE injured_animal
    SET species = CASE
      WHEN lower(btrim(species)) IN ('it', 'dog', 'собака') OR btrim(species) IN ('İt', 'İT') THEN 'dog'
      WHEN lower(btrim(species)) IN ('pişik', 'pisik', 'cat', 'кошка') OR btrim(species) IN ('Pişik', 'PİŞİK') THEN 'cat'
      WHEN species IN ('dog', 'cat', 'bird', 'other') THEN species
      ELSE 'other'
    END
    WHERE species IS NOT NULL;
  END IF;
END $$;

DO $$
DECLARE
  species_column_type text;
BEGIN
  SELECT udt_name INTO species_column_type
  FROM information_schema.columns
  WHERE table_schema = current_schema()
    AND table_name = 'lost_found'
    AND column_name = 'species';

  IF species_column_type = 'lost_found_species_enum' THEN
    UPDATE lost_found
    SET species = (
      CASE
        WHEN lower(btrim(species::text)) IN ('it', 'dog', 'собака') OR btrim(species::text) IN ('İt', 'İT') THEN 'dog'
        WHEN lower(btrim(species::text)) IN ('pişik', 'pisik', 'cat', 'кошка') OR btrim(species::text) IN ('Pişik', 'PİŞİK') THEN 'cat'
        WHEN species::text IN ('dog', 'cat', 'bird', 'other') THEN species::text
        ELSE 'other'
      END
    )::lost_found_species_enum
    WHERE species IS NOT NULL;
  ELSE
    UPDATE lost_found
    SET species = CASE
      WHEN lower(btrim(species)) IN ('it', 'dog', 'собака') OR btrim(species) IN ('İt', 'İT') THEN 'dog'
      WHEN lower(btrim(species)) IN ('pişik', 'pisik', 'cat', 'кошка') OR btrim(species) IN ('Pişik', 'PİŞİK') THEN 'cat'
      WHEN species IN ('dog', 'cat', 'bird', 'other') THEN species
      ELSE 'other'
    END
    WHERE species IS NOT NULL;
  END IF;
END $$;

DO $$
DECLARE
  category_column_type text;
BEGIN
  SELECT udt_name INTO category_column_type
  FROM information_schema.columns
  WHERE table_schema = current_schema()
    AND table_name = 'posts'
    AND column_name = 'category';

  IF category_column_type = 'posts_category_enum' THEN
    UPDATE posts
    SET category = (
      CASE
        WHEN lower(btrim(category::text)) IN ('tibbi yardım', 'medical') THEN 'medical'
        WHEN lower(btrim(category::text)) IN ('yem və ləvazimat', 'food') THEN 'food'
        WHEN lower(btrim(category::text)) IN ('sığınacaq', 'shelter') THEN 'shelter'
        WHEN lower(btrim(category::text)) IN ('sterilization', 'sterilizasiya') THEN 'sterilization'
        WHEN category::text IN ('medical', 'food', 'shelter', 'sterilization', 'other') THEN category::text
        ELSE 'other'
      END
    )::posts_category_enum
    WHERE category IS NOT NULL;
  ELSE
    UPDATE posts
    SET category = CASE
      WHEN lower(btrim(category)) IN ('tibbi yardım', 'medical') THEN 'medical'
      WHEN lower(btrim(category)) IN ('yem və ləvazimat', 'food') THEN 'food'
      WHEN lower(btrim(category)) IN ('sığınacaq', 'shelter') THEN 'shelter'
      WHEN lower(btrim(category)) IN ('sterilization', 'sterilizasiya') THEN 'sterilization'
      WHEN category IN ('medical', 'food', 'shelter', 'sterilization', 'other') THEN category
      ELSE 'other'
    END
    WHERE category IS NOT NULL;
  END IF;
END $$;

ALTER TABLE injured_animal
  ALTER COLUMN species TYPE injured_animal_species_enum USING species::injured_animal_species_enum;
ALTER TABLE lost_found
  ALTER COLUMN species TYPE lost_found_species_enum USING species::lost_found_species_enum;
ALTER TABLE posts
  ALTER COLUMN category TYPE posts_category_enum USING category::posts_category_enum;

ALTER TABLE posts
  ADD COLUMN IF NOT EXISTS language posts_language_enum NOT NULL DEFAULT 'az';
ALTER TABLE injured_animal
  ADD COLUMN IF NOT EXISTS language injured_animal_language_enum NOT NULL DEFAULT 'az';
ALTER TABLE lost_found
  ADD COLUMN IF NOT EXISTS language lost_found_language_enum NOT NULL DEFAULT 'az';
ALTER TABLE shelters
  ADD COLUMN IF NOT EXISTS language shelters_language_enum NOT NULL DEFAULT 'az';

COMMIT;
