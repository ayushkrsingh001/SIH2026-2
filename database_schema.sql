-- ==========================================
-- SUPABASE POSTGRESQL SCHEMA MIGRATION
-- ==========================================

-- 1. Create Profiles Table (Combining `users` and `profiles` from Firestore)
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    role TEXT NOT NULL DEFAULT 'farmer',
    
    -- Identity Details
    full_name TEXT,
    fathers_name TEXT,
    dob DATE,
    gender TEXT,
    blood_group TEXT,
    
    -- Official Identifications
    aadhaar TEXT,
    pan TEXT,
    ration_card_type TEXT,
    
    -- Contact & Address
    mobile TEXT,
    village TEXT,
    block TEXT,
    district TEXT,
    state TEXT,
    pin TEXT,
    
    -- Bank Details
    bank_name TEXT,
    branch TEXT,
    account_no TEXT,
    ifsc TEXT,
    
    -- Agricultural Details
    landholding TEXT,
    soil_health_card TEXT,
    khasra_no TEXT,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Turn on Row Level Security for profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Profiles Policies
CREATE POLICY "Public profiles are viewable by everyone."
    ON public.profiles FOR SELECT
    USING ( true );

CREATE POLICY "Users can insert their own profile."
    ON public.profiles FOR INSERT
    WITH CHECK ( auth.uid() = id );

CREATE POLICY "Users can update own profile."
    ON public.profiles FOR UPDATE
    USING ( auth.uid() = id );

-- Function to automatically create a profile when a new user signs up (Optional but good practice)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, role, created_at, updated_at)
  VALUES (new.id, 'farmer', now(), now());
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to call handle_new_user when an auth.user is created
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();


-- ==========================================
-- 2. Create Animals Table (Replacing `animals` collection)
CREATE TABLE public.animals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    tag_name TEXT NOT NULL,
    species TEXT NOT NULL,
    breed TEXT,
    age_months INTEGER NOT NULL,
    health TEXT DEFAULT 'Healthy',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Turn on Row Level Security for animals
ALTER TABLE public.animals ENABLE ROW LEVEL SECURITY;

-- Animals Policies
CREATE POLICY "Users can view their own animals."
    ON public.animals FOR SELECT
    USING ( auth.uid() = owner_id );

CREATE POLICY "Users can insert their own animals."
    ON public.animals FOR INSERT
    WITH CHECK ( auth.uid() = owner_id );

CREATE POLICY "Users can update their own animals."
    ON public.animals FOR UPDATE
    USING ( auth.uid() = owner_id );

CREATE POLICY "Users can delete their own animals."
    ON public.animals FOR DELETE
    USING ( auth.uid() = owner_id );

-- ==========================================
-- Realtime subscriptions
-- ==========================================
-- If we want to listen to changes on animals or profiles via Supabase Realtime
alter publication supabase_realtime add table public.profiles;
alter publication supabase_realtime add table public.animals;
