-- ==========================================
-- PASHU RAKSHAK — OUTBREAK DETECTION SCHEMA
-- Run this in Supabase SQL Editor
-- ==========================================

-- 1. Modify disease_reports to include dedicated numeric coordinates
ALTER TABLE public.disease_reports 
ADD COLUMN IF NOT EXISTS latitude DOUBLE PRECISION,
ADD COLUMN IF NOT EXISTS longitude DOUBLE PRECISION;

-- 2. Create potential_outbreaks table
CREATE TABLE IF NOT EXISTS public.potential_outbreaks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    disease TEXT NOT NULL,
    center_latitude DOUBLE PRECISION NOT NULL,
    center_longitude DOUBLE PRECISION NOT NULL,
    radius_km DOUBLE PRECISION NOT NULL DEFAULT 5,
    report_count INTEGER NOT NULL,
    risk_level TEXT NOT NULL, -- 'WATCH', 'ELEVATED', 'HIGH'
    status TEXT NOT NULL DEFAULT 'ACTIVE', -- 'POTENTIAL', 'UNDER_REVIEW', 'ACTIVE', 'CONTAINED', 'CLOSED'
    district TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.potential_outbreaks ENABLE ROW LEVEL SECURITY;

-- Allow all users to read outbreaks (so farmers can see alerts, vets/admins can see dashboard)
DROP POLICY IF EXISTS "Public can view potential outbreaks" ON public.potential_outbreaks;
CREATE POLICY "Public can view potential outbreaks"
    ON public.potential_outbreaks FOR SELECT
    USING ( true );

-- Allow authenticated users (farmers/vets reporting) to insert outbreaks
DROP POLICY IF EXISTS "Authenticated users can insert outbreaks" ON public.potential_outbreaks;
CREATE POLICY "Authenticated users can insert outbreaks"
    ON public.potential_outbreaks FOR INSERT
    WITH CHECK ( auth.role() = 'authenticated' );

-- Allow authenticated users to update outbreaks
DROP POLICY IF EXISTS "Authenticated users can update outbreaks" ON public.potential_outbreaks;
CREATE POLICY "Authenticated users can update outbreaks"
    ON public.potential_outbreaks FOR UPDATE
    USING ( auth.role() = 'authenticated' );


-- 3. Create a Postgres function to find nearby reports using the Haversine formula
-- Returns the count of reports for a given disease within X km in the last Y hours
CREATE OR REPLACE FUNCTION public.check_outbreak_threshold(
    p_disease TEXT,
    p_lat DOUBLE PRECISION,
    p_lng DOUBLE PRECISION,
    p_radius_km DOUBLE PRECISION DEFAULT 5,
    p_hours_window INTEGER DEFAULT 48
)
RETURNS TABLE (
    total_reports BIGINT,
    latest_report_time TIMESTAMP WITH TIME ZONE
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN QUERY
    SELECT 
        COUNT(id) as total_reports,
        MAX(created_at) as latest_report_time
    FROM public.disease_reports
    WHERE disease_name = p_disease
      AND created_at >= (now() - (p_hours_window || ' hours')::interval)
      AND latitude IS NOT NULL
      AND longitude IS NOT NULL
      -- Haversine formula approximation (Earth radius = 6371 km)
      AND (
          6371 * acos(
              cos(radians(p_lat)) * cos(radians(latitude)) *
              cos(radians(longitude) - radians(p_lng)) +
              sin(radians(p_lat)) * sin(radians(latitude))
          )
      ) <= p_radius_km;
END;
$$;


-- Add to realtime
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.potential_outbreaks;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
