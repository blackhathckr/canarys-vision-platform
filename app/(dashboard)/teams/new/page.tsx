/**
 * Create New Team Page
 *
 * Form page for creating a new team.
 */

import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';

import { auth } from '@/lib/auth/auth-options';
import { hasPermission } from '@/lib/auth/permissions';
import { Button } from '@/components/ui/button';
import { TeamForm } from '@/components/team/team-form';

export default async function NewTeamPage() {
  const session = await auth();

  if (!session?.user) {
    redirect('/login');
  }

  if (!hasPermission(session.user, 'teams', 'create')) {
    redirect('/teams');
  }

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 lg:p-6">
      {/* Back Link */}
      <div>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/teams">
            <ChevronLeft className="mr-1 h-4 w-4" />
            Back to Teams
          </Link>
        </Button>
      </div>

      {/* Form */}
      <div className="mx-auto w-full max-w-2xl">
        <TeamForm mode="create" />
      </div>
    </div>
  );
}
