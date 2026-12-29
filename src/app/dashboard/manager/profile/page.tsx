import { ProtectedRoute } from '@/components/shared/ProtectedRoute';
import { ProfileManager } from '@/components/dashboard/ProfileManager';

export default function ManagerProfilePage() {
  return (
    <ProtectedRoute allowedRoles={['store_manager']}>
      <ProfileManager />
    </ProtectedRoute>
  );
}
