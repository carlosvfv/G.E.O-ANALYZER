/*
  # Add pregnancy tracking fields to analysis results

  1. Changes
    - Add gestational_week column to analysis_results table
    - Add study_date column to analysis_results table
    - Update existing pregnancy_details to ensure consistent data structure

  2. Security
    - Maintain existing RLS policies
*/

-- Add new columns for better pregnancy tracking
ALTER TABLE analysis_results
ADD COLUMN IF NOT EXISTS gestational_week integer,
ADD COLUMN IF NOT EXISTS study_date date;

-- Create an index for better query performance
CREATE INDEX IF NOT EXISTS idx_analysis_results_study_date 
ON analysis_results(study_date);

-- Update existing records to extract week from pregnancy_details
UPDATE analysis_results
SET gestational_week = (pregnancy_details->>'gestationalWeek')::integer
WHERE pregnancy_details->>'gestationalWeek' IS NOT NULL
AND gestational_week IS NULL;