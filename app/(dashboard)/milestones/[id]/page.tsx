/**
 * Milestone Detail Page
 *
 * Displays detailed information about a milestone including activities.
 * Features a stepper component showing milestone position in the vision roadmap.
 */

import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { Suspense } from 'react';
import { format } from 'date-fns';
import {
  ArrowLeft,
  Loader2,
  Target,
  Calendar,
  Activity,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Edit,
  Map,
} from 'lucide-react';

import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ActivityList } from '@/components/activity/activity-list';
import { MilestoneStepper } from '@/components/milestone/milestone-stepper';

interface MilestoneDetailPageProps {
  params: Promise<{ id: string }>;
}

const statusConfig: Record<
  string,
  { label: string; color: string; bgColor: string; icon: React.ReactNode }
> = {
  NOT_STARTED: {
    label: 'Not Started',
    color: 'text-gray-500',
    bgColor: 'bg-gray-100',
    icon: <Clock className="h-4 w-4" />,
  },
  IN_PROGRESS: {
    label: 'In Progress',
    color: 'text-blue-500',
    bgColor: 'bg-blue-100',
    icon: <Activity className="h-4 w-4" />,
  },
  AT_RISK: {
    label: 'At Risk',
    color: 'text-yellow-500',
    bgColor: 'bg-yellow-100',
    icon: <AlertTriangle className="h-4 w-4" />,
  },
  COMPLETED: {
    label: 'Completed',
    color: 'text-green-500',
    bgColor: 'bg-green-100',
    icon: <CheckCircle2 className="h-4 w-4" />,
  },
  DELAYED: {
    label: 'Delayed',
    color: 'text-red-500',
    bgColor: 'bg-red-100',
    icon: <AlertTriangle className="h-4 w-4" />,
  },
};

async function MilestoneDetail({ milestoneId }: { milestoneId: string }) {
  const session = await auth();

  if (!session?.user) {
    redirect('/login');
  }

  // Fetch milestone with related data
  const milestone = await prisma.milestone.findUnique({
    where: { id: milestoneId },
    include: {
      vision: {
        select: {
          id: true,
          title: true,
          startYear: true,
          endYear: true,
        },
      },
      _count: {
        select: {
          activities: true,
          reviews: true,
        },
      },
    },
  });

  if (!milestone) {
    notFound();
  }

  // Fetch all milestones for the vision to show in the stepper
  const allMilestones = await prisma.milestone.findMany({
    where: { visionId: milestone.visionId },
    select: {
      id: true,
      label: true,
      title: true,
      status: true,
      progress: true,
      year: true,
      order: true,
    },
    orderBy: { order: 'asc' },
  });

  // Get activity statistics for this milestone
  const activityStats = await prisma.activity.groupBy({
    by: ['status'],
    where: { milestoneId },
    _count: { status: true },
  });

  const stats = {
    totalActivities: milestone._count.activities,
    completedActivities:
      activityStats.find((s) => s.status === 'COMPLETED')?._count?.status || 0,
    inProgressActivities:
      activityStats.find((s) => s.status === 'IN_PROGRESS')?._count?.status || 0,
    notStartedActivities:
      activityStats.find((s) => s.status === 'NOT_STARTED')?._count?.status || 0,
  };

  const canEdit = hasPermission(session.user, 'visions', 'update');
  const canCreateActivity = hasPermission(session.user, 'activities', 'create');

  const status = statusConfig[milestone.status] || statusConfig.NOT_STARTED;

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 lg:p-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href={`/visions/${milestone.vision.id}/roadmap`}>
            <ArrowLeft className="mr-1 h-4 w-4" />
            Back to Roadmap
          </Link>
        </Button>
      </div>

      {/* Milestone Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="flex items-start gap-4">
          {/* Year Badge */}
          <div className="flex h-16 w-16 flex-col items-center justify-center rounded-xl bg-primary/10">
            <span className="text-sm font-medium text-primary">{milestone.label}</span>
            <span className="text-lg font-bold text-primary">{milestone.year}</span>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight">{milestone.title}</h1>
              <Badge className={`${status.bgColor} ${status.color}`}>
                {status.icon}
                <span className="ml-1">{status.label}</span>
              </Badge>
            </div>

            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <Link
                href={`/visions/${milestone.vision.id}`}
                className="flex items-center gap-1 hover:text-primary"
              >
                <Target className="h-4 w-4" />
                {milestone.vision.title}
              </Link>
              {milestone.targetDate && (
                <span className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  Target: {format(new Date(milestone.targetDate), 'MMM d, yyyy')}
                </span>
              )}
            </div>

            {milestone.description && (
              <p className="max-w-2xl text-muted-foreground">{milestone.description}</p>
            )}
          </div>
        </div>

        {/* Actions */}
        {canEdit && (
          <Button variant="outline" asChild>
            <Link href={`/milestones/${milestone.id}/edit`}>
              <Edit className="mr-2 h-4 w-4" />
              Edit
            </Link>
          </Button>
        )}
      </div>

      {/* Milestone Stepper - Roadmap View */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Map className="h-5 w-5 text-muted-foreground" />
              <CardTitle className="text-lg">Vision Roadmap</CardTitle>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href={`/visions/${milestone.vision.id}/roadmap`}>
                View Full Roadmap
              </Link>
            </Button>
          </div>
          <CardDescription>
            {milestone.vision.title} • Year {milestone.vision.startYear} - {milestone.vision.endYear}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <MilestoneStepper
            milestones={allMilestones}
            currentMilestoneId={milestone.id}
            visionId={milestone.vision.id}
          />
        </CardContent>
      </Card>

      {/* Progress */}
      <Card>
        <CardContent className="py-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-medium">Milestone Progress</span>
              <span className="text-2xl font-bold">{Math.round(milestone.progress)}%</span>
            </div>
            <Progress value={milestone.progress} className="h-4" />
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-2xl font-bold">{stats.totalActivities}</p>
                <p className="text-xs text-muted-foreground">Total Activities</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-2xl font-bold">{stats.completedActivities}</p>
                <p className="text-xs text-muted-foreground">Completed</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-2xl font-bold">{stats.inProgressActivities}</p>
                <p className="text-xs text-muted-foreground">In Progress</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-2xl font-bold">{stats.notStartedActivities}</p>
                <p className="text-xs text-muted-foreground">Not Started</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="activities" className="w-full">
        <TabsList>
          <TabsTrigger value="activities">
            Activities ({milestone._count.activities})
          </TabsTrigger>
          <TabsTrigger value="reviews">
            Reviews ({milestone._count.reviews})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="activities" className="mt-6">
          <ActivityList
            milestoneId={milestone.id}
            visionId={milestone.vision.id}
            canCreate={canCreateActivity}
            showFilters={true}
          />
        </TabsContent>

        <TabsContent value="reviews" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Reviews</CardTitle>
              <CardDescription>
                Milestone reviews and assessments will appear here.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                <p className="text-sm">No reviews yet for this milestone.</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function MilestoneLoading() {
  return (
    <div className="flex flex-1 items-center justify-center p-8">
      <div className="flex flex-col items-center gap-2">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        <p className="text-sm text-muted-foreground">Loading milestone...</p>
      </div>
    </div>
  );
}

export default async function MilestoneDetailPage({ params }: MilestoneDetailPageProps) {
  const { id } = await params;

  return (
    <Suspense fallback={<MilestoneLoading />}>
      <MilestoneDetail milestoneId={id} />
    </Suspense>
  );
}
