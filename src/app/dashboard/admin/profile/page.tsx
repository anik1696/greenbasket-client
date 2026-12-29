import { ProtectedRoute } from '@/components/shared/ProtectedRoute';
import { ProfileManager } from '@/components/dashboard/ProfileManager';

export default function AdminProfilePage() {
  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <ProfileManager />
    </ProtectedRoute>
  );
}
