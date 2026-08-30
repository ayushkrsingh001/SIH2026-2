-- ==========================================
-- PASHU RAKSHAK — DEMO ANIMALS FOR HACKATHON
-- Run this in Supabase SQL Editor
-- (Requires an existing farmer profile to associate with)
-- ==========================================

DO $$
DECLARE
  demo_farmer_id UUID;
  rani_id UUID;
  mohan_id UUID;
BEGIN
  -- 1. Find a farmer to own these animals (We'll just grab the first one)
  SELECT id INTO demo_farmer_id FROM public.profiles WHERE role = 'farmer' LIMIT 1;

  IF demo_farmer_id IS NULL THEN
    RAISE NOTICE 'No farmer found. Please create a farmer account first.';
    RETURN;
  END IF;

  -- 2. Insert Rani (Healthy Cow with vaccinations)
  INSERT INTO public.animals (
    owner_id, tag_name, species, breed, sex, color, age_months, health, passport_status
  ) VALUES (
    demo_farmer_id, 'Rani', 'Cow', 'Gir', 'Female', 'Red', 48, 'Healthy', 'ACTIVE'
  ) RETURNING id INTO rani_id;

  -- Insert some Demo Vaccinations for Rani
  INSERT INTO public.vaccinations (
    animal_id, farmer_id, vaccine_name, disease, vaccination_date, next_due_date, status, vet_name, certificate_id
  ) VALUES (
    rani_id, demo_farmer_id, 'Raksha Ovac', 'FMD', CURRENT_DATE - INTERVAL '10 days', CURRENT_DATE + INTERVAL '180 days', 'COMPLETED', 'Dr. Amit Sharma', 'PVR-2026-RANI1'
  ), (
    rani_id, demo_farmer_id, 'HS Protect', 'Haemorrhagic Septicaemia', CURRENT_DATE - INTERVAL '40 days', CURRENT_DATE + INTERVAL '120 days', 'COMPLETED', 'Dr. Amit Sharma', 'PVR-2026-RANI2'
  );

  -- Insert some Demo Disease History for Rani
  INSERT INTO public.disease_reports (
    farmer_id, animal_id, title, disease_name, description, severity, status
  ) VALUES (
    demo_farmer_id, rani_id, 'Mild fever suspected FMD', 'Foot & Mouth Disease', 'Animal had mild fever and salivation but recovered after treatment.', 'moderate', 'resolved'
  );


  -- 3. Insert Mohan (Buffalo requiring attention)
  INSERT INTO public.animals (
    owner_id, tag_name, species, breed, sex, color, age_months, health, passport_status
  ) VALUES (
    demo_farmer_id, 'Mohan', 'Buffalo', 'Murrah', 'Male', 'Black', 36, 'Monitor', 'ACTIVE'
  ) RETURNING id INTO mohan_id;
  
  -- Overdue vaccination for Mohan
  INSERT INTO public.vaccinations (
    animal_id, farmer_id, vaccine_name, disease, vaccination_date, next_due_date, status, vet_name, certificate_id
  ) VALUES (
    mohan_id, demo_farmer_id, 'Raksha Ovac', 'FMD', CURRENT_DATE - INTERVAL '400 days', CURRENT_DATE - INTERVAL '10 days', 'OVERDUE', 'Dr. XYZ', 'PVR-2025-MOHAN'
  );


  -- 4. Insert Gauri (Sick Cow)
  INSERT INTO public.animals (
    owner_id, tag_name, species, breed, sex, color, age_months, health, passport_status
  ) VALUES (
    demo_farmer_id, 'Gauri', 'Cow', 'Sahiwal', 'Female', 'Brown', 60, 'Attention Required', 'ACTIVE'
  );

  RAISE NOTICE 'Demo animals successfully inserted for Farmer ID: %', demo_farmer_id;
END $$;
