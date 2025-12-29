-- Set up policies for game thumbnails in profile_pictures bucket
-- Games are stored in the same bucket under {user_id}/games/ folder

-- Enable RLS if not already enabled
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to upload to their own games folder
CREATE POLICY IF NOT EXISTS "Users can upload game thumbnails"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'm_profile_pictures'
  AND (storage.foldername(name))[1] = auth.uid()::text
  AND (storage.foldername(name))[2] = 'games'
);

-- Allow authenticated users to update their own game thumbnails
CREATE POLICY IF NOT EXISTS "Users can update their game thumbnails"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'm_profile_pictures'
  AND (storage.foldername(name))[1] = auth.uid()::text
  AND (storage.foldername(name))[2] = 'games'
);

-- Allow authenticated users to delete their own game thumbnails
CREATE POLICY IF NOT EXISTS "Users can delete their game thumbnails"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'm_profile_pictures'
  AND (storage.foldername(name))[1] = auth.uid()::text
  AND (storage.foldername(name))[2] = 'games'
);

-- Allow public read access to all game thumbnails
CREATE POLICY IF NOT EXISTS "Public can view game thumbnails"
ON storage.objects
FOR SELECT
TO public
USING (
  bucket_id = 'm_profile_pictures'
  AND (storage.foldername(name))[2] = 'games'
);
