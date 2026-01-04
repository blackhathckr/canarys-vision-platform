/**
 * Vision Detail Page
 *
 * Displays comprehensive vision details including milestones,
 * items, teams, and progress statistics.
 */

import { notFound, redirect } from 'next/navigation';
import { Suspense } from 'react';
import { Loader2 } from 'lucide-react';

import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { VisionHeader } from '@/components/vision/vision-header';
import { VisionItemList } from '@/components/vision/vision-item-list';
import { MilestoneTimeline } from '@/components/vision/milestone-timeline';
import { VisionStats } from '@/components/vision/vision-progress';
import { VisionTeamsList } from '@/components/vision/vision-teams-list';
import { ActivityList } from '@/components/activity/activity-list';

interface VisionDetailPageProps {
  params: Promise<{ id: string }>;
}

async function VisionDetail({ visionId }: { visionId: string }) {
  const session = await auth();

  if (!session?.user) {
    redirect('/login');
  }

  // Fetch vision with all related data
  const vision = await prisma.vision.findUnique({
    where: { id: visionId },
    include: {
      createdBy: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          avatar: true,
        },
      },
      items: {
        orderBy: { order: 'asc' },
        select: {
          id: true,
          title: true,
          description: true,
          order: true,
          progress: true,
          createdAt: true,
          _count: {
            select: { activities: true },
          },
        },
      },
      milestones: {
        orderBy: { order: 'asc' },
        select: {
          id: true,
          year: true,
          label: true,
          title: true,
          description: true,
          targetDate: true,
          status: true,
          progress: true,
          order: true,
          _count: {
            select: { activities: true },
          },
        },
      },
      teams: {
        select: {
          id: true,
          name: true,
          description: true,
          color: true,
          _count: {
            select: { members: true },
          },
        },
      },
      _count: {
        select: {
          items: true,
          milestones: true,
          teams: true,
          activities: true,
          reviews: true,
          documents: true,
          galleryItems: true,
          risks: true,
          challenges: true,
        },
      },
    },
  });

  if (!vision) {
    notFound();
  }

  // Get activity statistics
  const activityStats = await prisma.activity.groupBy({
    by: ['status'],
    where: { visionId },
    _count: { status: true },
  });

  const stats = {
    totalActivities: vision._count.activities,
    completedActivities:
      activityStats.find((s) => s.status === 'COMPLETED')?._count?.status || 0,
    inProgressActivities:
      activityStats.find((s) => s.status === 'IN_PROGRESS')?._count?.status || 0,
    notStartedActivities:
      activityStats.find((s) => s.status === 'NOT_STARTED')?._count?.status || 0,
  };

  const canEdit = hasPermission(session.user, 'visions', 'update');
  const canDelete = hasPermission(session.user, 'visions', 'delete');
  const canCreateActivity = hasPermission(session.user, 'activities', 'create');

  // Serialize dates for client components
  const serializedVision = {
    ...vision,
    createdAt: vision.createdAt.toISOString(),
    updatedAt: vision.updatedAt.toISOString(),
    items: vision.items.map((item) => ({
      ...item,
      createdAt: item.createdAt.toISOString(),
    })),
    milestones: vision.milestones.map((milestone) => ({
      ...milestone,
      targetDate: milestone.targetDate?.toISOString() || null,
    })),
  };

  return (
    <div className="flex flex-1 flex-col gap-8 p-4 lg:p-6">
      {/* Header with Overview */}
      <VisionHeader
        vision={serializedVision}
        canEdit={canEdit}
        canDelete={canDelete}
      />

      {/* Activity Stats */}
      <VisionStats stats={stats} />

      {/* Content Tabs */}
      <Tabs defaultValue="milestones" className="w-full">
        <TabsList>
          <TabsTrigger value="milestones">
            Milestones ({vision._count.milestones})
          </TabsTrigger>
          <TabsTrigger value="items">
            Vision Items ({vision._count.items})
          </TabsTrigger>
          <TabsTrigger value="teams">Teams ({vision._count.teams})</TabsTrigger>
          <TabsTrigger value="activities">
            Activities ({vision._count.activities})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="milestones" className="mt-6">
          <MilestoneTimeline
            visionId={vision.id}
            milestones={serializedVision.milestones}
            canEdit={canEdit}
          />
        </TabsContent>

        <TabsContent value="items" className="mt-6">
          <VisionItemList
            visionId={vision.id}
            items={serializedVision.items}
            canEdit={canEdit}
          />
        </TabsContent>

        <TabsContent value="teams" className="mt-6">
          <VisionTeamsList
            visionId={vision.id}
            teams={vision.teams}
            canEdit={canEdit}
          />
        </TabsContent>

        <TabsContent value="activities" className="mt-6">
          <ActivityList
            visionId={vision.id}
            canCreate={canCreateActivity}
            showFilters={true}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function VisionLoading() {
  return (
    <div className="flex flex-1 items-center justify-center p-8">
      <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
    </div>
  );
}

export default async function VisionDetailPage({
  params,
}: VisionDetailPageProps) {
  const { id } = await params;

  return (
    <Suspense fallback={<VisionLoading />}>
      <VisionDetail visionId={id} />
    </Suspense>
  );
}
