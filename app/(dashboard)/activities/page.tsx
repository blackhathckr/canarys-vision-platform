/**
 * Activities List Page
 *
 * Displays all activities with filtering and view options.
 */

import { Suspense } from 'react';
import Link from 'next/link';
import { Plus, Loader2, LayoutGrid, Kanban } from 'lucide-react';

import { auth } from '@/lib/auth/auth-options';
import { hasPermission } from '@/lib/auth/permissions';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ActivityList } from '@/components/activity/activity-list';
import { ActivityKanban } from '@/components/activity/activity-kanban';

interface ActivitiesPageProps {
  searchParams: Promise<{
    view?: 'list' | 'kanban';
    visionId?: string;
    teamId?: string;
  }>;
}

async function ActivitiesContent({
  searchParams,
}: {
  searchParams: ActivitiesPageProps['searchParams'];
}) {
  const params = await searchParams;
  const session = await auth();

  if (!session?.user) {
    return null;
  }

  const canCreate = hasPermission(session.user, 'activities', 'create');
  const canEdit = hasPermission(session.user, 'activities', 'update');
  const view = params.view || 'list';

  return (
    <Tabs defaultValue={view} className="w-full">
      <div className="flex items-center justify-between mb-6">
        <TabsList>
          <TabsTrigger value="list" className="gap-2">
            <LayoutGrid className="h-4 w-4" />
            List View
          </TabsTrigger>
          <TabsTrigger value="kanban" className="gap-2">
            <Kanban className="h-4 w-4" />
            Kanban Board
          </TabsTrigger>
        </TabsList>

        {canCreate && (
          <Button asChild>
            <Link href="/activities/new">
              <Plus className="mr-2 h-4 w-4" />
              New Activity
            </Link>
          </Button>
        )}
      </div>

      <TabsContent value="list" className="mt-0">
        <ActivityList
          visionId={params.visionId}
          teamId={params.teamId}
          canCreate={canCreate}
          showAddButton={false}
        />
      </TabsContent>

      <TabsContent value="kanban" className="mt-0">
        <ActivityKanban
          visionId={params.visionId}
          teamId={params.teamId}
          canEdit={canEdit}
        />
      </TabsContent>
    </Tabs>
  );
}

function ActivitiesLoading() {
  return (
    <div className="flex items-center justify-center py-12">
      <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
    </div>
  );
}

export default async function ActivitiesPage({
  searchParams,
}: ActivitiesPageProps) {
  const session = await auth();

  if (!session?.user) {
    return null;
  }

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 lg:p-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Activities</h1>
        <p className="text-muted-foreground">
          Manage and track all activities across your visions
        </p>
      </div>

      {/* Content */}
      <Suspense fallback={<ActivitiesLoading />}>
        <ActivitiesContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
