import { Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { KycVerificationPanel } from '../../components/admin/KycVerificationPanel';

export default function AdminKycPage() {
  const { isAdmin } = useAuth();
  if (!isAdmin) return <Navigate to="/portal" replace />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-charcoal">Merchant KYC</h1>
        <p className="mt-1 text-sm text-forest-muted">
          Verify business registration and identity documents before onboarding merchants.
        </p>
      </div>
      <KycVerificationPanel />
    </div>
  );
}
