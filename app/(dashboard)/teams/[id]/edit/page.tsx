/**
 * Edit Team Page
 *
 * Form page for editing an existing team.
 */

import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';

import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';
import { Button } from '@/components/ui/button';
import { TeamForm } from '@/components/team/team-form';

interface EditTeamPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditTeamPage({ params }: EditTeamPageProps) {
  const { id } = await params;
  const session = await auth();

  if (!session?.user) {
    redirect('/login');
  }

  if (!hasPermission(session.user, 'teams', 'update')) {
    redirect('/teams');
  }

  // Fetch team data
  const team = await prisma.team.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      description: true,
      color: true,
      visionId: true,
      parentId: true,
    },
  });

  if (!team) {
    notFound();
  }

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 lg:p-6">
      {/* Back Link */}
      <div>
        <Button variant="ghost" size="sm" asChild>
          <Link href={`/teams/${id}`}>
            <ChevronLeft className="mr-1 h-4 w-4" />
            Back to Team
          </Link>
        </Button>
      </div>

      {/* Form */}
      <div className="mx-auto w-full max-w-2xl">
        <TeamForm mode="edit" initialData={team} />
      </div>
    </div>
  );
}
