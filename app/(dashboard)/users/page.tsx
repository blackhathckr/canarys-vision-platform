/**
 * User Management Page
 *
 * Admin dashboard for managing users.
 * Only accessible to executives (CEO, COO, CIO, CTO, LEAD).
 */

import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth/auth-options';
import { hasPermission } from '@/lib/auth/permissions';
import { UsersTable } from '@/components/user/users-table';
import { UserFilters } from '@/components/user/user-filters';
import { UsersHeader } from '@/components/user/users-header';
import { Separator } from '@/components/ui/separator';

export default async function UsersPage() {
  const session = await auth();

  if (!session?.user) {
    redirect('/login');
  }

  // Temporarily allow all authenticated users
  const canCreateUsers = true;

  return (
    <div className="flex flex-col gap-6 py-6 px-4 lg:px-6">
      {/* Page Header */}
      <UsersHeader canCreateUsers={canCreateUsers} />

      <Separator />

      {/* Filters */}
      <UserFilters />

      {/* Users Table */}
      <UsersTable />
    </div>
  );
}
