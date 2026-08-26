-- ==========================================
-- SUPABASE POSTGRESQL MIGRATION V2
-- Feature: Veterinarian Roles & Disease Alert Network
-- ==========================================

-- 1. Extend Profiles Table for Veterinarians
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS license_number TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS specialization TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS experience_years INTEGER;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS clinic_name TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_available BOOLEAN DEFAULT true;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS latitude DOUBLE PRECISION;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS longitude DOUBLE PRECISION;

-- 2. Disease Reports Table
CREATE TABLE public.disease_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    farmer_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    animal_id UUID REFERENCES public.animals(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    symptoms TEXT[],
    description TEXT,
    severity TEXT,
    image_url TEXT,
    location TEXT,
    district TEXT,
    state TEXT,
    status TEXT DEFAULT 'open', -- open, in_progress, resolved
    assigned_vet_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Notifications Table
CREATE TABLE public.notifications (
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
CREATE TABLE public.conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    report_id UUID REFERENCES public.disease_reports(id) ON DELETE CASCADE,
    farmer_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    vet_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. Messages Table
CREATE TABLE public.messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID REFERENCES public.conversations(id) ON DELETE CASCADE,
    sender_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    message TEXT NOT NULL,
    attachment_url TEXT,
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ==========================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==========================================

-- Disease Reports
ALTER TABLE public.disease_reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Farmers view own reports, vets view all"
    ON public.disease_reports FOR SELECT
    USING ( auth.uid() = farmer_id OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'veterinarian') );

CREATE POLICY "Farmers can create reports"
    ON public.disease_reports FOR INSERT
    WITH CHECK ( auth.uid() = farmer_id );

CREATE POLICY "Vets can update reports"
    ON public.disease_reports FOR UPDATE
    USING ( auth.uid() = farmer_id OR auth.uid() = assigned_vet_id OR assigned_vet_id IS NULL );

-- Notifications
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own notifications"
    ON public.notifications FOR SELECT
    USING ( auth.uid() = recipient_id );
CREATE POLICY "Anyone can insert notifications"
    ON public.notifications FOR INSERT
    WITH CHECK ( true ); 
CREATE POLICY "Users can update own notifications"
    ON public.notifications FOR UPDATE
    USING ( auth.uid() = recipient_id );

-- Conversations
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Participants can view conversations"
    ON public.conversations FOR SELECT
    USING ( auth.uid() = farmer_id OR auth.uid() = vet_id );
CREATE POLICY "Vets can create conversations"
    ON public.conversations FOR INSERT
    WITH CHECK ( auth.uid() = vet_id );

-- Messages
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Participants can view messages"
    ON public.messages FOR SELECT
    USING ( EXISTS (SELECT 1 FROM conversations WHERE id = conversation_id AND (farmer_id = auth.uid() OR vet_id = auth.uid())) );
CREATE POLICY "Participants can insert messages"
    ON public.messages FOR INSERT
    WITH CHECK ( auth.uid() = sender_id AND EXISTS (SELECT 1 FROM conversations WHERE id = conversation_id AND (farmer_id = auth.uid() OR vet_id = auth.uid())) );
CREATE POLICY "Participants can update messages"
    ON public.messages FOR UPDATE
    USING ( EXISTS (SELECT 1 FROM conversations WHERE id = conversation_id AND (farmer_id = auth.uid() OR vet_id = auth.uid())) );

-- ==========================================
-- SUPABASE REALTIME SUBSCRIPTIONS
-- ==========================================
ALTER PUBLICATION supabase_realtime ADD TABLE public.disease_reports;
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
ALTER PUBLICATION supabase_realtime ADD TABLE public.conversations;
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
