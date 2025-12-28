# M.O.N.K.Y Dashboard Setup Instructions

## Supabase Configuration

### 1. Create a Supabase Project

1. Go to [Supabase](https://supabase.com) and create a new project
2. Once created, go to Project Settings > API
3. Copy your project URL and keys

### 2. Update Environment Variables

Edit the `.env.local` file in the root directory and add your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url_here
NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY=your_supabase_anon_key_here
NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY=your_NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY_here
```

### 3. Disable Email Confirmation (IMPORTANT)

**This step is REQUIRED to avoid "Email not confirmed" errors.**

1. Go to your Supabase project dashboard
2. Navigate to **Authentication** > **Providers**
3. Click on **Email** provider
4. Find **Confirm email** option and **DISABLE** it (toggle off)
5. Click **Save**

See [SUPABASE_EMAIL_SETUP.md](SUPABASE_EMAIL_SETUP.md) for detailed instructions and troubleshooting.

### 4. Create the Database Tables

In your Supabase project:

1. Go to the SQL Editor
2. Run the SQL script from `supabase/migrations/create_m_users_table.sql`
3. Run the SQL script from `supabase/migrations/create_accounts_table.sql`

**m_users table fields:**
- `id` (UUID, references auth.users)
- `email` (TEXT, unique)
- `full_name` (TEXT)
- `role` (TEXT, 'user' or 'admin', default: 'user')
- `is_verified` (BOOLEAN, default: false) - false = not verified, true = verified
- `verification_date` (TIMESTAMPTZ, nullable)
- `created_at` (TIMESTAMPTZ, auto-set)
- `updated_at` (TIMESTAMPTZ, auto-updated)

**accounts table fields:**
- `id` (UUID, primary key)
- `user_id` (UUID, references auth.users)
- `account_name` (TEXT)
- `account_color` (TEXT, hex color code)
- `initial_amount` (DECIMAL)
- `current_amount` (DECIMAL)
- `is_archived` (BOOLEAN, default: false)
- `account_type` (TEXT: saving, general, primary, salary, offers)
- `created_at` (TIMESTAMPTZ, auto-set)
- `updated_at` (TIMESTAMPTZ, auto-updated)

Both tables include:
- Row Level Security (RLS) policies
- Indexes for better performance
- Triggers for automatic timestamp updates

### 5. Verify and Create Your First Admin User

After running the migration and registering a user:

**To verify a user:**
1. Go to Supabase Dashboard > Table Editor > m_users
2. Find your user record
3. Change `is_verified` from `false` to `true`
4. Optionally update `verification_date` to current timestamp
5. Save the changes

**To make a user an admin:**
1. In the same m_users table
2. Change the `role` field from 'user' to 'admin'
3. Save the changes

Now when you log in with that account:
- You'll be able to login (because `is_verified` is `true`)
- You'll have access to the Admin Settings page (because `role` is 'admin')

## Features

### Authentication

- **Login**: `/login` - Sign in with email and password
- **Register**: `/register` - Create a new account with full name, email, and password
- **Auto-redirect**: Authenticated users are redirected from login/register pages
- **Protected routes**: All routes except login/register require authentication

### Role-Based Access Control

- **User role**: Can access all navigation items except Admin Settings
- **Admin role**: Can access all navigation items including Admin Settings
- The Admin Settings navigation item is automatically hidden for non-admin users

### Navigation

- Overview (`/`)
- Transactions (`/transactions`)
- Fixed Transactions (`/fixed-transactions`)
- Accounts (`/accounts`)
- Projects (`/projects`)
- Goals (`/goals`)
- Notes (`/notes`)
- Admin Settings (`/admin`) - Admin only

### Accounts Management

- **Create Account**: Add accounts with name, color, initial amount, type, and archive status
- **Account Types**: Saving, General, Primary, Salary, Offers
- **Privacy**: Saving accounts have hidden amounts with toggle to reveal
- **Actions**: Edit, Archive/Unarchive, Delete accounts
- **Overview Display**: Active (non-archived) accounts shown on overview page

### UI Features

- Clock widget in left sidebar showing Gujarat, India time (IST)
- Consistent theme using M.O.N.K.Y design system
- Sign out option in user menu
- Dynamic user information display
- Account cards with color-coded borders
- Hidden amounts for saving accounts with eye icon toggle

## Running the Application

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## Notes

- The `is_verified` (boolean) and `verification_date` fields are not shown during registration
- Users are created with `role: 'user'` and `is_verified: false` by default
- Only admins can view and access the Admin Settings page
- The middleware ensures all routes are protected except login and register pages
- Saving type accounts automatically hide amounts for privacy
- Archived accounts are not displayed on the overview page
