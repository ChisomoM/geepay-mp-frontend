import { createContext } from 'react';
import type { AuthUser } from '@/types/auth';

export interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isStoreOwner: boolean;
  isMerchant: boolean;
  isCustomer: boolean;
  memberships: unknown[];
  adminProfile: unknown;
  documents: unknown[];
  login: (email: string, password: string) => Promise<AuthUser>;
  loginFromResponse: (data: any) => Promise<AuthUser>;
  logout: () => void;
  hasRole: (role: string) => boolean;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export default AuthContext;
