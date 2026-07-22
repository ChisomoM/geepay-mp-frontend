import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { CreateStoreForm } from '../../components/portal/merchant/CreateStoreForm';

export default function MerchantAddStorePage() {
  const { isStoreOwner } = useAuth();
  const navigate = useNavigate();

  if (!isStoreOwner) return <Navigate to="/portal" replace />;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-charcoal">Add store / branch</h1>
        <p className="mt-1 text-sm text-forest-muted">
          Launch a new customer-facing location under your business.
        </p>
      </header>
      <CreateStoreForm onSuccess={() => navigate('/portal/owner/stores')} />
    </div>
  );
}
