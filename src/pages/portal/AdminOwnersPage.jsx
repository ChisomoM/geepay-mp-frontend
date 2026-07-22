import { Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { OnboardOwnerForm, OwnerList } from '../../components/portal/admin/AdminPanels';

export default function AdminOwnersPage() {
  const { isAdmin } = useAuth();
  if (!isAdmin) return <Navigate to="/portal" replace />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-charcoal">Store Owners</h1>
        <p className="mt-1 text-sm text-forest-muted">
          Onboard new vendors and manage existing store owner accounts.
        </p>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <OnboardOwnerForm onSuccess={() => window.location.reload()} />
        <div>
          <h2 className="mb-3 font-semibold text-charcoal">All Store Owners</h2>
          <OwnerList />
        </div>
      </div>
    </div>
  );
}
