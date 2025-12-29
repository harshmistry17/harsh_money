-- Enable RLS on storage.objects table (if not already enabled)
-- Note: This is already enabled by default in Supabase, but we add it for completeness

-- Policy: Allow users to upload their own profile pictures
-- Users can INSERT files into their own folder (user_id/*)
CREATE POLICY "Users can upload their own profile pictures"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'm_profile_pictures'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Policy: Allow users to update/replace their own profile pictures
-- Users can UPDATE files in their own folder (user_id/*)
CREATE POLICY "Users can update their own profile pictures"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'm_profile_pictures'
  AND (storage.foldername(name))[1] = auth.uid()::text
)
WITH CHECK (
  bucket_id = 'm_profile_pictures'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Policy: Allow users to delete their own profile pictures
-- Users can DELETE files in their own folder (user_id/*)
CREATE POLICY "Users can delete their own profile pictures"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'm_profile_pictures'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Policy: Allow public read access to all profile pictures
-- Anyone can SELECT/view profile pictures (needed for displaying avatars)
CREATE POLICY "Public can view profile pictures"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'm_profile_pictures');
