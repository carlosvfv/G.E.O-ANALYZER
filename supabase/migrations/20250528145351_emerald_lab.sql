-- Create storage bucket for images if it doesn't exist
DO $$
BEGIN
    INSERT INTO storage.buckets (id, name, public) 
    VALUES ('images', 'images', true)
    ON CONFLICT (id) DO NOTHING;
END $$;

-- Storage policies (drop if exist to avoid conflicts)
DROP POLICY IF EXISTS "Images are publicly accessible" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload images" ON storage.objects;

CREATE POLICY "Images are publicly accessible"
  ON storage.objects FOR SELECT
  TO public
  USING (bucket_id = 'images');

CREATE POLICY "Authenticated users can upload images"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'images');