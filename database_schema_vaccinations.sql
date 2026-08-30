-- ==========================================
-- PASHU RAKSHAK — VACCINATIONS SCHEMA
-- Run this in Supabase SQL Editor
-- ==========================================

CREATE TABLE IF NOT EXISTS public.vaccinations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    animal_id UUID REFERENCES public.animals(id) ON DELETE CASCADE,
    farmer_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    vaccine_name TEXT NOT NULL,
    disease TEXT NOT NULL,
    vaccination_date DATE NOT NULL,
    next_due_date DATE,
    status TEXT NOT NULL DEFAULT 'COMPLETED',
    vet_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    vet_name TEXT NOT NULL,
    clinic_name TEXT,
    location TEXT,
    certificate_id TEXT UNIQUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Turn on Row Level Security
ALTER TABLE public.vaccinations ENABLE ROW LEVEL SECURITY;

-- Policies

-- 1. Farmers can view vaccinations for their animals
DROP POLICY IF EXISTS "Farmers view own animals vaccinations" ON public.vaccinations;
CREATE POLICY "Farmers view own animals vaccinations"
    ON public.vaccinations FOR SELECT
    USING ( auth.uid() = farmer_id );

-- 2. Vets can insert vaccinations
DROP POLICY IF EXISTS "Vets can insert vaccinations" ON public.vaccinations;
CREATE POLICY "Vets can insert vaccinations"
    ON public.vaccinations FOR INSERT
    WITH CHECK ( EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('veterinarian', 'vet')) );

-- 3. Vets can update vaccinations (if needed)
DROP POLICY IF EXISTS "Vets can update vaccinations" ON public.vaccinations;
CREATE POLICY "Vets can update vaccinations"
    ON public.vaccinations FOR UPDATE
    USING ( EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('veterinarian', 'vet')) );

-- 4. Vets can view all vaccinations
DROP POLICY IF EXISTS "Vets view all vaccinations" ON public.vaccinations;
CREATE POLICY "Vets view all vaccinations"
    ON public.vaccinations FOR SELECT
    USING ( EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('veterinarian', 'vet')) );

-- 5. Public read access to verify certificate
DROP POLICY IF EXISTS "Public can verify certificate" ON public.vaccinations;
CREATE POLICY "Public can verify certificate"
    ON public.vaccinations FOR SELECT
    USING ( true );

-- Add to realtime
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.vaccinations;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
