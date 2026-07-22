import { Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { MerchantOnboardingWizard } from '../../components/onboarding/MerchantOnboardingWizard';

export default function MerchantAddBusinessPage() {
  const { isMerchant } = useAuth();
  if (!isMerchant) return <Navigate to="/portal" replace />;
  return <MerchantOnboardingWizard mode="additional" />;
}
