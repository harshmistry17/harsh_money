import bcrypt from 'bcryptjs';
import { createClient } from '@/lib/supabase/client';

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: 'user' | 'admin';
  is_verified: boolean;
}

export async function hashPassword(password: string): Promise<string> {
  return await bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return await bcrypt.compare(password, hash);
}

export async function signup(email: string, password: string, fullName: string, contact?: string) {
  const supabase = createClient();

  // Check if user already exists
  const { data: existingUser } = await supabase
    .from('m_users')
    .select('id')
    .eq('email', email)
    .single();

  if (existingUser) {
    throw new Error('User with this email already exists');
  }

  // Hash password
  const passwordHash = await hashPassword(password);

  // Create user
  const { data, error } = await supabase
    .from('m_users')
    .insert({
      email,
      password_hash: passwordHash,
      full_name: fullName,
      contact: contact || null,
      role: 'user',
      is_verified: false,
      status: 1,
    })
    .select()
    .single();

  if (error) throw error;

  return data;
}

export async function login(email: string, password: string) {
  const supabase = createClient();

  // Get user by email
  const { data: user, error } = await supabase
    .from('m_users')
    .select('*')
    .eq('email', email)
    .single();

  if (error || !user) {
    throw new Error('Invalid email or password');
  }

  // Verify password
  const isValid = await verifyPassword(password, user.password_hash);

  if (!isValid) {
    throw new Error('Invalid email or password');
  }

  // Check if user is verified
  if (!user.is_verified) {
    throw new Error('Your account is pending admin approval');
  }

  // Store user session in localStorage
  const userSession = {
    id: user.id,
    email: user.email,
    full_name: user.full_name,
    role: user.role,
    is_verified: user.is_verified,
  };

  if (typeof window !== 'undefined') {
    localStorage.setItem('user', JSON.stringify(userSession));
  }

  return userSession;
}

export function logout() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('user');
    window.location.href = '/login';
  }
}

export function getCurrentUser(): User | null {
  if (typeof window === 'undefined') return null;

  const userStr = localStorage.getItem('user');
  if (!userStr) return null;

  try {
    return JSON.parse(userStr);
  } catch {
    return null;
  }
}

export function isAdmin(): boolean {
  const user = getCurrentUser();
  return user?.role === 'admin' && user?.is_verified === true;
}

export function isAuthenticated(): boolean {
  const user = getCurrentUser();
  return user !== null && user.is_verified === true;
}
