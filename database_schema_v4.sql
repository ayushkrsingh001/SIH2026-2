-- ==========================================
-- SUPABASE POSTGRESQL MIGRATION V4
-- Feature: Veterinarian Profile Fields
-- ==========================================

-- Add new columns to the existing profiles table for Vet specific details
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS vet_registration_no TEXT,
ADD COLUMN IF NOT EXISTS vet_degree TEXT,
ADD COLUMN IF NOT EXISTS vet_specialization TEXT,
ADD COLUMN IF NOT EXISTS vet_experience_years TEXT,
ADD COLUMN IF NOT EXISTS vet_clinic_name TEXT;

-- Note: Run this script in the Supabase SQL Editor to apply these changes.
