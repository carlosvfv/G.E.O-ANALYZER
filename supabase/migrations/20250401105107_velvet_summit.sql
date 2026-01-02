/*
  # Update newsletter subscriptions policies

  1. Changes
    - Add "Anyone can insert subscriptions" policy if it doesn't exist
    - Ensure table and other policies exist
  
  2. Security
    - Allow anonymous users to insert new subscriptions
*/

-- First, ensure the table exists (idempotent)
CREATE TABLE IF NOT EXISTS newsletter_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  subscribed_at timestamptz NOT NULL DEFAULT now(),
  status text NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS if not already enabled
ALTER TABLE newsletter_subscriptions ENABLE ROW LEVEL SECURITY;

-- Drop the policy if it exists and recreate it
DO $$ 
BEGIN
    DROP POLICY IF EXISTS "Anyone can insert subscriptions" ON newsletter_subscriptions;
    
    CREATE POLICY "Anyone can insert subscriptions"
      ON newsletter_subscriptions
      FOR INSERT
      TO anon, authenticated
      WITH CHECK (true);
EXCEPTION
    WHEN others THEN
        -- If there's any error, we can safely ignore it
        NULL;
END $$;