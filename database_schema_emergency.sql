-- =============================================
-- PASHU RAKSHAK SOS - EMERGENCY SYSTEM SCHEMA
-- =============================================

-- 1. Emergency Cases Table
CREATE TABLE IF NOT EXISTS public.emergency_cases (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    emergency_id TEXT NOT NULL UNIQUE, -- e.g. SOS-2026-00482
    farmer_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    animal_type TEXT NOT NULL,
    emergency_reason TEXT NOT NULL,
    description TEXT,
    
    -- Location
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    village TEXT,
    district TEXT,
    
    -- Priority & Status
    priority TEXT DEFAULT 'CRITICAL',
    status TEXT DEFAULT 'SEARCHING_VET', 
    -- Statuses: SEARCHING_VET, ALERT_SENT, ACCEPTED, ON_THE_WAY, ARRIVED, RESOLVED, CANCELLED, EXPIRED
    
    -- Assignment
    assigned_vet_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    
    -- Timeline
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    accepted_at TIMESTAMP WITH TIME ZONE,
    arrived_at TIMESTAMP WITH TIME ZONE,
    resolved_at TIMESTAMP WITH TIME ZONE,
    
    -- Resolution notes
    treatment_provided TEXT,
    follow_up_required BOOLEAN DEFAULT false,
    next_visit_date DATE
);

-- Index for searching nearby vets quickly or filtering by status
CREATE INDEX IF NOT EXISTS idx_emergency_cases_status ON public.emergency_cases(status);
CREATE INDEX IF NOT EXISTS idx_emergency_cases_district ON public.emergency_cases(district);
CREATE INDEX IF NOT EXISTS idx_emergency_cases_farmer ON public.emergency_cases(farmer_id);
CREATE INDEX IF NOT EXISTS idx_emergency_cases_vet ON public.emergency_cases(assigned_vet_id);

-- =============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =============================================

ALTER TABLE public.emergency_cases ENABLE ROW LEVEL SECURITY;

-- Anyone authenticated can view emergencies (MVP relaxed policy)
DROP POLICY IF EXISTS "Farmers view own emergencies" ON public.emergency_cases;
CREATE POLICY "Farmers view own emergencies"
    ON public.emergency_cases FOR SELECT
    USING ( auth.role() = 'authenticated' );

-- Farmers can create emergencies
DROP POLICY IF EXISTS "Farmers can create emergencies" ON public.emergency_cases;
CREATE POLICY "Farmers can create emergencies"
    ON public.emergency_cases FOR INSERT
    WITH CHECK ( auth.uid() = farmer_id );

-- Farmers can update their emergencies (e.g. Cancel before accepted)
-- Vets can update emergencies assigned to them, or to accept unassigned ones
-- Admins can update any
DROP POLICY IF EXISTS "Users can update emergencies" ON public.emergency_cases;
CREATE POLICY "Users can update emergencies"
    ON public.emergency_cases FOR UPDATE
    USING ( 
      auth.uid() = farmer_id OR 
      auth.uid() = assigned_vet_id OR 
      status = 'SEARCHING_VET' OR 
      EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
    );

-- =============================================
-- DISTANCE FUNCTION FOR NEAREST VET (Haversine)
-- =============================================
-- Drops it first just in case
DROP FUNCTION IF EXISTS get_nearest_available_vets(DOUBLE PRECISION, DOUBLE PRECISION, INT);

CREATE OR REPLACE FUNCTION get_nearest_available_vets(
    farmer_lat DOUBLE PRECISION,
    farmer_lon DOUBLE PRECISION,
    limit_count INT DEFAULT 5
)
RETURNS TABLE (
    vet_id UUID,
    full_name TEXT,
    phone TEXT,
    distance_km DOUBLE PRECISION
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        p.id as vet_id,
        p.full_name,
        p.phone,
        -- Haversine formula for distance in KM
        (6371 * acos(cos(radians(farmer_lat)) 
            * cos(radians(CAST(split_part(p.location, ',', 1) AS DOUBLE PRECISION))) 
            * cos(radians(CAST(split_part(p.location, ',', 2) AS DOUBLE PRECISION)) - radians(farmer_lon)) 
            + sin(radians(farmer_lat)) 
            * sin(radians(CAST(split_part(p.location, ',', 1) AS DOUBLE PRECISION))))) AS distance_km
    FROM 
        public.profiles p
    WHERE 
        p.role IN ('veterinarian', 'vet')
        AND p.location IS NOT NULL
        AND p.location LIKE '%,%' -- Assuming location is stored as 'lat,lon' in profiles
    ORDER BY 
        distance_km ASC
    LIMIT limit_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- =============================================
-- SUPABASE REALTIME SUBSCRIPTIONS
-- =============================================
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.emergency_cases;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
