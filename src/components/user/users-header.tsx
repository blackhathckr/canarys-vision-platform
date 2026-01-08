'use client';

/**
 * Users Page Header Component
 *
 * Header with title and Add User button that opens a dialog.
 */

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { IconUserPlus } from '@tabler/icons-react';
import { CreateUserDialog } from './create-user-dialog';

interface UsersHeaderProps {
  canCreateUsers: boolean;
}

export function UsersHeader({ canCreateUsers }: UsersHeaderProps) {
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">User Management</h1>
          <p className="text-muted-foreground">
            Manage users, roles, and permissions
          </p>
        </div>
        {canCreateUsers && (
          <Button onClick={() => setDialogOpen(true)}>
            <IconUserPlus className="mr-2 h-4 w-4" />
            Add User
          </Button>
        )}
      </div>

      <CreateUserDialog open={dialogOpen} onOpenChange={setDialogOpen} />
    </>
  );
}
