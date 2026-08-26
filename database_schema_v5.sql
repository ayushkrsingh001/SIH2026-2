-- ==========================================
-- PASHU RAKSHA — COMPLETE SETUP SCRIPT
-- Run this ONCE in Supabase SQL Editor
-- It creates ALL required tables safely
-- ==========================================

-- =============================================
-- V2: Disease Reports, Notifications, Chat
-- =============================================

-- 1. Extend Profiles Table for Veterinarians
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS license_number TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS specialization TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS experience_years INTEGER;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS clinic_name TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_available BOOLEAN DEFAULT true;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS latitude DOUBLE PRECISION;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS longitude DOUBLE PRECISION;

-- V4: Vet profile fields
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS vet_registration_no TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS vet_degree TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS vet_specialization TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS vet_experience_years TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS vet_clinic_name TEXT;

-- 2. Disease Reports Table
CREATE TABLE IF NOT EXISTS public.disease_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    farmer_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    animal_id UUID REFERENCES public.animals(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    disease_name TEXT,
    symptoms TEXT[],
    description TEXT,
    severity TEXT,
    image_url TEXT,
    location TEXT,
    district TEXT,
    state TEXT,
    status TEXT DEFAULT 'open',
    assigned_vet_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Notifications Table
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recipient_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    sender_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    type TEXT NOT NULL,
    title TEXT NOT NULL,
    message TEXT,
    reference_type TEXT,
    reference_id UUID,
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Conversations Table (For in-app Chat)
CREATE TABLE IF NOT EXISTS public.conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    report_id UUID REFERENCES public.disease_reports(id) ON DELETE CASCADE,
    farmer_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    vet_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. Messages Table
CREATE TABLE IF NOT EXISTS public.messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID REFERENCES public.conversations(id) ON DELETE CASCADE,
    sender_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    message TEXT NOT NULL,
    attachment_url TEXT,
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6. Vet Inventory Table
CREATE TABLE IF NOT EXISTS public.vet_inventory (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    vet_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    item_name TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'medicine',
    quantity INTEGER NOT NULL DEFAULT 0,
    unit TEXT NOT NULL DEFAULT 'vials',
    expiry_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- =============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =============================================

-- Disease Reports
ALTER TABLE public.disease_reports ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Farmers view own reports, vets view all" ON public.disease_reports;
CREATE POLICY "Farmers view own reports, vets view all"
    ON public.disease_reports FOR SELECT
    USING ( auth.uid() = farmer_id OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('veterinarian', 'vet')) );

DROP POLICY IF EXISTS "Farmers can create reports" ON public.disease_reports;
CREATE POLICY "Farmers can create reports"
    ON public.disease_reports FOR INSERT
    WITH CHECK ( auth.uid() = farmer_id );

DROP POLICY IF EXISTS "Vets can update reports" ON public.disease_reports;
CREATE POLICY "Vets can update reports"
    ON public.disease_reports FOR UPDATE
    USING ( auth.uid() = farmer_id OR auth.uid() = assigned_vet_id OR assigned_vet_id IS NULL OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('veterinarian', 'vet')) );

-- Notifications
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own notifications" ON public.notifications;
CREATE POLICY "Users can view own notifications"
    ON public.notifications FOR SELECT
    USING ( auth.uid() = recipient_id );

DROP POLICY IF EXISTS "Anyone can insert notifications" ON public.notifications;
DROP POLICY IF EXISTS "Authenticated users can insert notifications" ON public.notifications;
CREATE POLICY "Authenticated users can insert notifications"
    ON public.notifications FOR INSERT
    WITH CHECK ( auth.uid() IS NOT NULL );

DROP POLICY IF EXISTS "Users can update own notifications" ON public.notifications;
CREATE POLICY "Users can update own notifications"
    ON public.notifications FOR UPDATE
    USING ( auth.uid() = recipient_id );

-- Conversations
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Participants can view conversations" ON public.conversations;
CREATE POLICY "Participants can view conversations"
    ON public.conversations FOR SELECT
    USING ( auth.uid() = farmer_id OR auth.uid() = vet_id );

DROP POLICY IF EXISTS "Vets can create conversations" ON public.conversations;
CREATE POLICY "Vets can create conversations"
    ON public.conversations FOR INSERT
    WITH CHECK ( auth.uid() = vet_id );

-- Messages
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Participants can view messages" ON public.messages;
CREATE POLICY "Participants can view messages"
    ON public.messages FOR SELECT
    USING ( EXISTS (SELECT 1 FROM conversations WHERE id = conversation_id AND (farmer_id = auth.uid() OR vet_id = auth.uid())) );

DROP POLICY IF EXISTS "Participants can insert messages" ON public.messages;
CREATE POLICY "Participants can insert messages"
    ON public.messages FOR INSERT
    WITH CHECK ( auth.uid() = sender_id AND EXISTS (SELECT 1 FROM conversations WHERE id = conversation_id AND (farmer_id = auth.uid() OR vet_id = auth.uid())) );

DROP POLICY IF EXISTS "Participants can update messages" ON public.messages;
CREATE POLICY "Participants can update messages"
    ON public.messages FOR UPDATE
    USING ( EXISTS (SELECT 1 FROM conversations WHERE id = conversation_id AND (farmer_id = auth.uid() OR vet_id = auth.uid())) );

-- Vet Inventory
ALTER TABLE public.vet_inventory ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Vets can view own inventory" ON public.vet_inventory;
CREATE POLICY "Vets can view own inventory"
    ON public.vet_inventory FOR SELECT USING (auth.uid() = vet_id);

DROP POLICY IF EXISTS "Vets can insert own inventory" ON public.vet_inventory;
CREATE POLICY "Vets can insert own inventory"
    ON public.vet_inventory FOR INSERT WITH CHECK (auth.uid() = vet_id);

DROP POLICY IF EXISTS "Vets can update own inventory" ON public.vet_inventory;
CREATE POLICY "Vets can update own inventory"
    ON public.vet_inventory FOR UPDATE USING (auth.uid() = vet_id);

DROP POLICY IF EXISTS "Vets can delete own inventory" ON public.vet_inventory;
CREATE POLICY "Vets can delete own inventory"
    ON public.vet_inventory FOR DELETE USING (auth.uid() = vet_id);

-- =============================================
-- SUPABASE REALTIME SUBSCRIPTIONS
-- =============================================
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.disease_reports;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.conversations;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- ==========================================
-- DONE! All tables, RLS policies and realtime are set up.
-- Now go to Storage > Create bucket 'disease-photos' (set to Public)
-- ==========================================
