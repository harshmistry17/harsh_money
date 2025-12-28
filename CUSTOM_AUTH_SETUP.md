# Custom Authentication Setup (m_users Table Only)

This application now uses **custom authentication** with the `m_users` table instead of Supabase Auth.

## How It Works

### Database
- **m_users table** stores all user data including:
  - `id` (UUID, auto-generated)
  - `email` (unique)
  - `password_hash` (bcrypt hashed)
  - `full_name`
  - `role` ('user' or 'admin')
  - `is_verified` (boolean - true/false)
  - `verification_date`

### Authentication Flow

**Registration:**
1. User fills form with email, password, full name
2. POST request to `/api/auth/register`
3. Password is hashed using bcrypt
4. User record created in `m_users` table with `is_verified: false`
5. User redirected to login page

**Login:**
1. User enters email and password
2. POST request to `/api/auth/login`
3. Email is looked up in `m_users` table
4. Password is compared with stored hash using bcrypt
5. If `is_verified` is false: Login denied
6. If `is_verified` is true: Session cookie created
7. User redirected to dashboard

**Session Management:**
- Sessions stored in HTTP-only cookie named `session`
- Cookie contains: userId, email, role, fullName
- Cookie expires after 7 days
- Middleware checks cookie on every request

**Logout:**
1. POST request to `/api/auth/logout`
2. Session cookie is deleted
3. User redirected to login page

## API Routes

### POST /api/auth/register
Register a new user
```json
{
  "email": "user@example.com",
  "password": "password123",
  "fullName": "John Doe"
}
```

### POST /api/auth/login
Login an existing user
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

### POST /api/auth/logout
Logout current user (no body required)

## User Verification

Users cannot login until verified by an admin:

1. User registers (creates account with `is_verified: false`)
2. Admin goes to Supabase Dashboard > Table Editor > m_users
3. Admin changes `is_verified` from `false` to `true`
4. User can now login

## Role-Based Access

**User Role (`role: 'user'`):**
- Can access all pages except /admin
- Admin Settings hidden in navigation

**Admin Role (`role: 'admin'`):**
- Can access all pages including /admin
- Admin Settings visible in navigation
- Middleware enforces admin-only access to /admin routes

## Security Features

- **Password Hashing**: bcrypt with salt rounds of 10
- **HTTP-Only Cookies**: Session cannot be accessed by JavaScript
- **Secure Cookies**: In production, cookies are HTTPS-only
- **SameSite**: Lax setting prevents CSRF attacks
- **Middleware Protection**: All routes protected except /login and /register
- **No RLS Needed**: Authorization handled in application layer

## Important Notes

1. **NO Supabase Auth**: We don't use `supabase.auth.signUp()` or `supabase.auth.signInWithPassword()`
2. **Still Use Supabase**: We use Supabase as the database (for m_users, accounts tables)
3. **Manual Verification**: Admins must manually verify users in Supabase dashboard
4. **Session-Based**: Uses cookie-based sessions, not JWT tokens

## Migration Steps

If you already have the old Supabase Auth setup:

1. **Drop and recreate m_users table** using the new migration script
2. **Delete all users** from Supabase Auth dashboard (if any)
3. **Register new users** through the /register page
4. **Manually verify** users in Supabase Table Editor

## Testing

1. Register a new user at `/register`
2. Try to login - should fail with "not verified" error
3. Go to Supabase > Table Editor > m_users
4. Set `is_verified` to `true` for your user
5. Login again - should succeed
6. Check that you're redirected to dashboard
7. Test logout - should redirect to login

## Making First Admin

1. Register a user
2. Verify the user (`is_verified: true`)
3. In Supabase Table Editor, change `role` from 'user' to 'admin'
4. Login with this user
5. You should see "Admin Settings" in navigation
6. You can access `/admin` page
