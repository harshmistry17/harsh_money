# Disable Email Confirmation in Supabase

To fix the "Email not confirmed" error, you need to disable email confirmation in your Supabase project.

## Steps to Disable Email Confirmation

1. Go to your Supabase project dashboard
2. Navigate to **Authentication** > **Providers** in the left sidebar
3. Click on **Email** provider
4. Scroll down to **Email Settings**
5. Find the option **Confirm email** and **DISABLE** it (toggle it off)
6. Click **Save** at the bottom

## Alternative: Enable Email Confirmation (Optional)

If you want to keep email confirmation enabled, you need to:

1. Set up email templates in Supabase
2. Configure SMTP settings
3. Update the `emailRedirectTo` in the registration code

For this project, we recommend **disabling** email confirmation since we're using our own `is_verified` field in the `m_users` table.

## How Our Verification Works

Instead of Supabase's email confirmation, we use:

1. **is_verified** field in `m_users` table (boolean)
   - `false` = User is NOT verified (default)
   - `true` = User IS verified

2. **Login Flow**:
   - User signs in with email/password
   - System checks `is_verified` field in database
   - If `is_verified` is `false`, login is rejected with message
   - If `is_verified` is `true`, login proceeds

3. **Admin Verification**:
   - Admins can manually verify users by:
     - Going to Supabase Dashboard
     - Table Editor > m_users
     - Changing `is_verified` from `false` to `true`
     - Updating `verification_date` to current timestamp

## Testing After Setup

1. Disable email confirmation in Supabase
2. Register a new user
3. User will be created with `is_verified: false`
4. Trying to login will show: "Your account is not verified yet"
5. Manually change `is_verified` to `true` in Supabase
6. Login should now work successfully

## Role-Based Access

After verification:
- **Regular users** (`role: 'user'`): Can access all pages except Admin Settings
- **Admin users** (`role: 'admin'`): Can access all pages including Admin Settings
