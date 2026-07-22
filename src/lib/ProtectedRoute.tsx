import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/lib/context/useAuth';
import { hasAnyRole } from '@/lib/permissions';
import type { AccountType } from '@/types/auth';
import { Skeleton } from '@/components/common/Skeleton';

export interface ProtectedRouteProps {
  children: ReactNode;
  roles?: AccountType[];
}

export function ProtectedRoute({ children, roles = [] }: ProtectedRouteProps) {
  const { isAuthenticated, loading, hasRole } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center p-8">
        <Skeleton className="h-8 w-48" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (roles.length > 0 && !hasAnyRole(hasRole, roles)) {
    return <Navigate to="/portal" replace />;
  }

  return <>{children}</>;
}
