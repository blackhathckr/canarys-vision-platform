/**
 * Edit Activity Page
 *
 * Form page for editing an existing activity.
 */

import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';

import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';
import { Button } from '@/components/ui/button';
import { ActivityForm } from '@/components/activity/activity-form';

interface EditActivityPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditActivityPage({
  params,
}: EditActivityPageProps) {
  const { id } = await params;
  const session = await auth();

  if (!session?.user) {
    redirect('/login');
  }

  if (!hasPermission(session.user, 'activities', 'update')) {
    redirect('/activities');
  }

  // Fetch activity data
  const activity = await prisma.activity.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      description: true,
      visionId: true,
      milestoneId: true,
      visionItemId: true,
      teamId: true,
      parentId: true,
      status: true,
      priority: true,
      progress: true,
      startDate: true,
      endDate: true,
      estimatedHours: true,
      actualHours: true,
      assignedToId: true,
    },
  });

  if (!activity) {
    notFound();
  }

  // Serialize dates
  const serializedActivity = {
    ...activity,
    startDate: activity.startDate?.toISOString() || null,
    endDate: activity.endDate?.toISOString() || null,
  };

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 lg:p-6">
      {/* Back Link */}
      <div>
        <Button variant="ghost" size="sm" asChild>
          <Link href={`/activities/${id}`}>
            <ChevronLeft className="mr-1 h-4 w-4" />
            Back to Activity
          </Link>
        </Button>
      </div>

      {/* Form */}
      <div className="mx-auto w-full max-w-2xl">
        <ActivityForm mode="edit" initialData={serializedActivity} />
      </div>
    </div>
  );
}
