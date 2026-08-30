-- ==========================================
-- PASHU RAKSHAK — DIGITAL PASSPORT SCHEMA
-- Run this in Supabase SQL Editor
-- ==========================================

-- 1. Add missing columns to animals table
ALTER TABLE public.animals 
ADD COLUMN IF NOT EXISTS animal_id TEXT UNIQUE,
ADD COLUMN IF NOT EXISTS passport_id TEXT UNIQUE,
ADD COLUMN IF NOT EXISTS passport_status TEXT DEFAULT 'ACTIVE', -- 'ACTIVE' or 'INACTIVE'
ADD COLUMN IF NOT EXISTS color TEXT,
ADD COLUMN IF NOT EXISTS sex TEXT,
ADD COLUMN IF NOT EXISTS photo TEXT;

-- 2. Create a sequence for unique animal numbers
CREATE SEQUENCE IF NOT EXISTS animal_id_seq START 1024;

-- 3. Create a Postgres Trigger function to auto-generate IDs
CREATE OR REPLACE FUNCTION generate_animal_passport_id()
RETURNS TRIGGER AS $$
DECLARE
  seq_val INT;
  species_code TEXT;
BEGIN
  -- Extract first 3 characters of species for code (e.g., Cow -> COW, Buffalo -> BUF)
  IF NEW.species IS NOT NULL AND NEW.species != '' THEN
    species_code := UPPER(SUBSTRING(NEW.species, 1, 3));
  ELSE
    species_code := 'UNK';
  END IF;

  -- Generate unique sequence value
  SELECT nextval('animal_id_seq') INTO seq_val;

  -- Assign Animal ID if not provided (Format: PR-COW-1024)
  IF NEW.animal_id IS NULL THEN
    NEW.animal_id := 'PR-' || species_code || '-' || seq_val;
  END IF;

  -- Assign Passport ID if not provided (Format: PASS-PR-COW-1024)
  IF NEW.passport_id IS NULL THEN
    NEW.passport_id := 'PASS-' || NEW.animal_id;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 4. Attach trigger to animals table
DROP TRIGGER IF EXISTS trigger_generate_animal_id ON public.animals;
CREATE TRIGGER trigger_generate_animal_id
BEFORE INSERT ON public.animals
FOR EACH ROW
EXECUTE FUNCTION generate_animal_passport_id();

-- 5. Set RLS policy for public to read basic animal profiles if they have the animal_id
-- (Important for public QR scanning where the user is unauthenticated)
DROP POLICY IF EXISTS "Public can view animal by animal_id" ON public.animals;
CREATE POLICY "Public can view animal by animal_id"
    ON public.animals FOR SELECT
    USING ( true ); -- We allow selecting any animal, but the frontend will filter what fields it displays to public users

-- Done!
