/*
  # Create analysis results table

  1. New Tables
    - `analysis_results`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users)
      - `diagnosis` (text)
      - `findings` (text array)
      - `recommendations` (text array)
      - `confidence` (integer)
      - `image_url` (text)
      - `pregnancy_details` (jsonb)
      - `analysis_date` (text)
      - `created_at` (timestamp with time zone)

  2. Security
    - Enable RLS on `analysis_results` table
    - Add policy for users to read their own results
    - Add policy for users to insert their own results
*/

CREATE TABLE IF NOT EXISTS analysis_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  diagnosis text NOT NULL,
  findings text[] NOT NULL,
  recommendations text[] NOT NULL,
  confidence integer NOT NULL,
  image_url text NOT NULL,
  pregnancy_details jsonb,
  analysis_date text NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE analysis_results ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own results"
  ON analysis_results
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own results"
  ON analysis_results
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);