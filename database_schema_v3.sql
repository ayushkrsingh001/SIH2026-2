-- ==========================================
-- SUPABASE POSTGRESQL MIGRATION V3
-- Feature: Veterinarian Clinical Tools (Inventory)
-- ==========================================

-- 1. Vet Inventory Table
CREATE TABLE IF NOT EXISTS public.vet_inventory (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    vet_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    item_name TEXT NOT NULL,
    category TEXT NOT NULL, -- 'vaccine', 'medicine', 'equipment'
    quantity INTEGER NOT NULL DEFAULT 0,
    unit TEXT, -- 'vials', 'bottles', 'tablets'
    expiry_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ==========================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==========================================

ALTER TABLE public.vet_inventory ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Vets can view own inventory"
    ON public.vet_inventory FOR SELECT
    USING ( auth.uid() = vet_id );

CREATE POLICY "Vets can insert own inventory"
    ON public.vet_inventory FOR INSERT
    WITH CHECK ( auth.uid() = vet_id );

CREATE POLICY "Vets can update own inventory"
    ON public.vet_inventory FOR UPDATE
    USING ( auth.uid() = vet_id );

CREATE POLICY "Vets can delete own inventory"
    ON public.vet_inventory FOR DELETE
    USING ( auth.uid() = vet_id );
