/**
 * User Management Page
 *
 * Admin dashboard for managing users.
 * Only accessible to executives (CEO, COO, CIO, CTO).
 */

import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth/auth-options';
import { hasPermission } from '@/lib/auth/permissions';
import { UsersTable } from '@/components/user/users-table';
import { UserFilters } from '@/components/user/user-filters';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { IconUserPlus } from '@tabler/icons-react';
import Link from 'next/link';

export default async function UsersPage() {
  const session = await auth();

  if (!session?.user) {
    redirect('/login');
  }

  // Check if user has permission to manage users
  const canManageUsers = hasPermission(session.user, 'users', 'read');

  if (!canManageUsers) {
    redirect('/dashboard');
  }

  const canCreateUsers = hasPermission(session.user, 'users', 'create');

  return (
    <div className="flex flex-col gap-6 py-6 px-4 lg:px-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">User Management</h1>
          <p className="text-muted-foreground">
            Manage users, roles, and permissions
          </p>
        </div>
        {canCreateUsers && (
          <Button asChild>
            <Link href="/users/new">
              <IconUserPlus className="mr-2 h-4 w-4" />
              Add User
            </Link>
          </Button>
        )}
      </div>

      <Separator />

      {/* Filters */}
      <UserFilters />

      {/* Users Table */}
      <UsersTable />
    </div>
  );
}
