-- ==========================================
-- SUPABASE POSTGRESQL - SEED VET INVENTORY
-- Inserts real veterinary medicines, vaccines & equipment
-- for ALL users with role = 'vet' or 'veterinarian'
-- ==========================================

-- This will populate inventory for every vet user in the system.
-- RLS ensures each vet only sees their own items.

DO $$
DECLARE
  vet_user RECORD;
BEGIN
  FOR vet_user IN 
    SELECT id FROM public.profiles WHERE role IN ('vet', 'veterinarian')
  LOOP

    -- ===================== VACCINES =====================
    INSERT INTO public.vet_inventory (vet_id, item_name, category, quantity, unit, expiry_date)
    VALUES
      (vet_user.id, 'FMD Vaccine (Raksha Ovac)', 'vaccine', 120, 'vials', '2027-06-15'),
      (vet_user.id, 'HS Vaccine (Haemorrhagic Septicaemia)', 'vaccine', 80, 'vials', '2027-03-20'),
      (vet_user.id, 'BQ Vaccine (Black Quarter)', 'vaccine', 60, 'vials', '2027-04-10'),
      (vet_user.id, 'Brucella Vaccine (Rev-1)', 'vaccine', 45, 'vials', '2027-01-25'),
      (vet_user.id, 'Anthrax Spore Vaccine', 'vaccine', 30, 'vials', '2027-08-30'),
      (vet_user.id, 'PPR Vaccine (Peste des Petits Ruminants)', 'vaccine', 100, 'vials', '2027-05-12'),
      (vet_user.id, 'Goat Pox Vaccine', 'vaccine', 50, 'vials', '2027-02-28'),
      (vet_user.id, 'Rabies Vaccine (Raksharab)', 'vaccine', 40, 'vials', '2026-12-15'),
      (vet_user.id, 'Theileriosis Vaccine (Raksha Theileria)', 'vaccine', 35, 'vials', '2027-07-01'),
      (vet_user.id, 'Enterotoxaemia Vaccine', 'vaccine', 55, 'vials', '2027-09-18');

    -- ===================== MEDICINES =====================
    INSERT INTO public.vet_inventory (vet_id, item_name, category, quantity, unit, expiry_date)
    VALUES
      (vet_user.id, 'Ivermectin 1% Injection', 'medicine', 200, 'bottles', '2027-11-30'),
      (vet_user.id, 'Oxytetracycline LA Injection', 'medicine', 150, 'bottles', '2027-08-15'),
      (vet_user.id, 'Meloxicam 5mg/ml Injection', 'medicine', 100, 'bottles', '2027-06-20'),
      (vet_user.id, 'Dexamethasone Sodium Phosphate', 'medicine', 80, 'vials', '2027-04-10'),
      (vet_user.id, 'Calcium Borogluconate 25%', 'medicine', 60, 'bottles', '2027-09-25'),
      (vet_user.id, 'Enrofloxacin 10% Injection', 'medicine', 90, 'bottles', '2027-07-12'),
      (vet_user.id, 'Albendazole 600mg Bolus', 'medicine', 500, 'tablets', '2027-12-31'),
      (vet_user.id, 'Fenbendazole 1500mg Bolus', 'medicine', 300, 'tablets', '2027-10-15'),
      (vet_user.id, 'Amoxicillin + Cloxacillin Suspension', 'medicine', 70, 'bottles', '2027-05-08'),
      (vet_user.id, 'Gentamicin Sulphate Injection', 'medicine', 65, 'vials', '2027-03-22'),
      (vet_user.id, 'Pheniramine Maleate (Avil Vet)', 'medicine', 50, 'vials', '2027-08-01'),
      (vet_user.id, 'Atropine Sulphate Injection', 'medicine', 40, 'vials', '2027-02-14'),
      (vet_user.id, 'Iron Dextran Injection', 'medicine', 75, 'bottles', '2027-11-10'),
      (vet_user.id, 'Vitamin AD3E Injection', 'medicine', 120, 'bottles', '2027-06-30'),
      (vet_user.id, 'Oxytocin Injection 10 IU/ml', 'medicine', 45, 'vials', '2026-11-20'),
      (vet_user.id, 'Flunixin Meglumine Injection', 'medicine', 55, 'bottles', '2027-07-25'),
      (vet_user.id, 'Diminazene Aceturate (Berenil)', 'medicine', 30, 'vials', '2027-01-30'),
      (vet_user.id, 'Ceftiofur Sodium Injection', 'medicine', 25, 'vials', '2027-04-18'),
      (vet_user.id, 'Tincture Iodine Solution', 'medicine', 40, 'bottles', '2028-01-01'),
      (vet_user.id, 'Povidone Iodine 5% (Betadine Vet)', 'medicine', 60, 'bottles', '2028-03-15');

    -- ===================== EQUIPMENT =====================
    INSERT INTO public.vet_inventory (vet_id, item_name, category, quantity, unit, expiry_date)
    VALUES
      (vet_user.id, 'Disposable Syringes 10ml', 'equipment', 500, 'pieces', NULL),
      (vet_user.id, 'Disposable Syringes 5ml', 'equipment', 800, 'pieces', NULL),
      (vet_user.id, 'Hypodermic Needles 18G', 'equipment', 1000, 'pieces', NULL),
      (vet_user.id, 'Surgical Gloves (Sterile)', 'equipment', 200, 'pieces', '2028-06-30'),
      (vet_user.id, 'AI Gun (Artificial Insemination)', 'equipment', 5, 'pieces', NULL),
      (vet_user.id, 'AI Sheath Covers', 'equipment', 300, 'pieces', NULL),
      (vet_user.id, 'Stomach Tube (Bovine)', 'equipment', 3, 'pieces', NULL),
      (vet_user.id, 'Trocar & Cannula Set', 'equipment', 4, 'pieces', NULL),
      (vet_user.id, 'Ear Tag Applicator', 'equipment', 2, 'pieces', NULL),
      (vet_user.id, 'Ear Tags (Yellow RFID)', 'equipment', 500, 'pieces', NULL),
      (vet_user.id, 'Digital Veterinary Thermometer', 'equipment', 6, 'pieces', NULL),
      (vet_user.id, 'Hoof Trimmer Set', 'equipment', 3, 'pieces', NULL),
      (vet_user.id, 'Castration Burdizzo Clamp', 'equipment', 2, 'pieces', NULL),
      (vet_user.id, 'Dehorning Wire Set', 'equipment', 4, 'pieces', NULL),
      (vet_user.id, 'Suture Kit (Nylon + Catgut)', 'equipment', 25, 'pieces', '2028-12-31');

  END LOOP;
END $$;

-- Done! All vet users now have a fully populated inventory.
