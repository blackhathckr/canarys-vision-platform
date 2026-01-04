/**
 * Create New Activity Page
 *
 * Form page for creating a new activity.
 */

import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';

import { auth } from '@/lib/auth/auth-options';
import { hasPermission } from '@/lib/auth/permissions';
import { Button } from '@/components/ui/button';
import { ActivityForm } from '@/components/activity/activity-form';

interface NewActivityPageProps {
  searchParams: Promise<{
    visionId?: string;
    milestoneId?: string;
    parentId?: string;
  }>;
}

export default async function NewActivityPage({
  searchParams,
}: NewActivityPageProps) {
  const params = await searchParams;
  const session = await auth();

  if (!session?.user) {
    redirect('/login');
  }

  if (!hasPermission(session.user, 'activities', 'create')) {
    redirect('/activities');
  }

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 lg:p-6">
      {/* Back Link */}
      <div>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/activities">
            <ChevronLeft className="mr-1 h-4 w-4" />
            Back to Activities
          </Link>
        </Button>
      </div>

      {/* Form */}
      <div className="mx-auto w-full max-w-2xl">
        <ActivityForm
          mode="create"
          defaultVisionId={params.visionId}
          defaultMilestoneId={params.milestoneId}
          defaultParentId={params.parentId}
        />
      </div>
    </div>
  );
}
