/**
 * Dashboard Page
 *
 * Main dashboard with KPIs, charts, and recent activity.
 */

import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ChevronRight, CheckCircle2, Loader2, AlertTriangle, FileText, Activity as ActivityIcon } from 'lucide-react';

import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  KPICard,
  KPICardSkeleton,
  ProgressChart,
  ProgressChartSkeleton,
  TrendChart,
  TrendChartSkeleton,
  TeamVelocityChart,
  TeamVelocityChartSkeleton,
  ChallengeDistributionChart,
  ChallengeDistributionChartSkeleton,
} from '@/components/dashboard';
import { subDays, format, eachDayOfInterval, startOfDay, eachWeekOfInterval, startOfWeek, endOfWeek, formatDistanceToNow } from 'date-fns';

async function DashboardKPIs() {
  // Fetch all stats in parallel
  const [
    visionStats,
    teamCount,
    memberCount,
    activityStats,
    challengeStats,
  ] = await Promise.all([
    prisma.vision.groupBy({
      by: ['status'],
      _count: { id: true },
    }),
    prisma.team.count(),
    prisma.teamMember.groupBy({
      by: ['userId'],
      _count: { userId: true },
    }),
    prisma.activity.groupBy({
      by: ['status'],
      _count: { id: true },
    }),
    prisma.challenge.groupBy({
      by: ['status'],
      _count: { id: true },
    }),
  ]);

  // Process stats
  const totalVisions = visionStats.reduce((sum, v) => sum + v._count.id, 0);
  const activeVisions = visionStats.find((v) => v.status === 'ACTIVE')?._count.id || 0;

  const totalActivities = activityStats.reduce((sum, a) => sum + a._count.id, 0);
  const completedActivities = activityStats.find((a) => a.status === 'COMPLETED')?._count.id || 0;

  const totalChallenges = challengeStats.reduce((sum, c) => sum + c._count.id, 0);
  const openChallenges = (
    (challengeStats.find((c) => c.status === 'OPEN')?._count.id || 0) +
    (challengeStats.find((c) => c.status === 'IN_PROGRESS')?._count.id || 0)
  );

  const completionRate = totalActivities > 0
    ? Math.round((completedActivities / totalActivities) * 100)
    : 0;

  return (
    <div className="*:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card grid grid-cols-1 gap-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:shadow-xs md:grid-cols-2 lg:grid-cols-4">
      <KPICard
        title="Active Visions"
        value={activeVisions}
        subtitle={`${totalVisions} total`}
        trend={{
          value: 0,
          direction: 'stable',
          label: 'Total visions tracked',
        }}
      />
      <KPICard
        title="Team Members"
        value={memberCount.length}
        subtitle={`${teamCount} teams`}
        trend={{
          value: 0,
          direction: 'stable',
          label: 'Active team members',
        }}
      />
      <KPICard
        title="Activities"
        value={totalActivities}
        subtitle={`${completedActivities} completed`}
        trend={{
          value: completionRate,
          direction: completionRate >= 50 ? 'up' : 'down',
          label: 'completion rate',
        }}
      />
      <KPICard
        title="Open Challenges"
        value={openChallenges}
        subtitle={`${totalChallenges} total`}
        trend={{
          value: 0,
          direction: openChallenges > 5 ? 'up' : 'stable',
          label: openChallenges > 5 ? 'Needs attention' : 'Under control',
        }}
      />
    </div>
  );
}

function DashboardKPIsSkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {[1, 2, 3, 4].map((i) => (
        <KPICardSkeleton key={i} />
      ))}
    </div>
  );
}

async function ProgressSection() {
  const days = 30;
  const startDate = subDays(new Date(), days);
  const intervals = eachDayOfInterval({ start: startDate, end: new Date() });

  // Fetch completed activities with dates
  const completedActivities = await prisma.activity.findMany({
    where: {
      status: 'COMPLETED',
      updatedAt: { gte: startDate },
    },
    select: {
      id: true,
      updatedAt: true,
    },
    orderBy: { updatedAt: 'asc' },
  });

  const totalCount = await prisma.activity.count();

  // Calculate cumulative progress for each day
  const progressData = intervals.map((date) => {
    const dateEnd = new Date(startOfDay(date));
    dateEnd.setHours(23, 59, 59, 999);

    const completedByDate = completedActivities.filter(
      (a) => new Date(a.updatedAt) <= dateEnd
    ).length;

    const progress = totalCount > 0 ? Math.round((completedByDate / totalCount) * 100) : 0;

    return {
      date: format(date, 'MMM d'),
      progress,
      completed: completedByDate,
      total: totalCount,
    };
  });

  return (
    <ProgressChart
      data={progressData}
      title="Progress Over Time"
      description="Activity completion progress over the last 30 days"
    />
  );
}

async function RecentActivitySection() {
  const since = subDays(new Date(), 7);

  const [recentActivities, recentChallenges, recentReviews] = await Promise.all([
    prisma.activity.findMany({
      where: { updatedAt: { gte: since } },
      orderBy: { updatedAt: 'desc' },
      take: 10,
      select: {
        id: true,
        title: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        assignedTo: {
          select: { id: true, firstName: true, lastName: true },
        },
      },
    }),
    prisma.challenge.findMany({
      where: { updatedAt: { gte: since } },
      orderBy: { updatedAt: 'desc' },
      take: 10,
      select: {
        id: true,
        title: true,
        status: true,
        severity: true,
        createdAt: true,
        updatedAt: true,
      },
    }),
    prisma.review.findMany({
      where: { updatedAt: { gte: since } },
      orderBy: { updatedAt: 'desc' },
      take: 10,
      select: {
        id: true,
        title: true,
        status: true,
        period: true,
        createdAt: true,
        updatedAt: true,
      },
    }),
  ]);

  type ActivityItem = {
    id: string;
    type: 'activity' | 'challenge' | 'review';
    status: string;
    title: string;
    description?: string;
    userName?: string;
    timestamp: Date;
    href: string;
  };

  const activities: ActivityItem[] = [];

  recentActivities.forEach((a) => {
    activities.push({
      id: a.id,
      type: 'activity',
      status: a.status,
      title: a.title,
      userName: a.assignedTo ? `${a.assignedTo.firstName} ${a.assignedTo.lastName}` : undefined,
      timestamp: a.updatedAt,
      href: `/activities/${a.id}`,
    });
  });

  recentChallenges.forEach((c) => {
    activities.push({
      id: c.id,
      type: 'challenge',
      status: c.status,
      title: c.title,
      description: `${c.severity} severity`,
      timestamp: c.updatedAt,
      href: `/challenges/${c.id}`,
    });
  });

  recentReviews.forEach((r) => {
    activities.push({
      id: r.id,
      type: 'review',
      status: r.status,
      title: r.title,
      description: r.period,
      timestamp: r.updatedAt,
      href: `/reviews/${r.id}`,
    });
  });

  activities.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

  const getStatusIcon = (status: string) => {
    if (status === 'COMPLETED' || status === 'RESOLVED' || status === 'CLOSED' || status === 'PUBLISHED' || status === 'APPROVED') {
      return <CheckCircle2 className="size-4 text-green-500" />;
    }
    if (status === 'IN_PROGRESS' || status === 'IN_REVIEW') {
      return <Loader2 className="size-4 text-blue-500 animate-spin" />;
    }
    return <ActivityIcon className="size-4 text-muted-foreground" />;
  };

  const getTypeIcon = (type: string) => {
    if (type === 'activity') return <ActivityIcon className="size-4" />;
    if (type === 'challenge') return <AlertTriangle className="size-4" />;
    return <FileText className="size-4" />;
  };

  const getTypeBadge = (type: string) => {
    const colors: Record<string, string> = {
      activity: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
      challenge: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
      review: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
    };
    return colors[type] || '';
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription>Latest updates across all areas (live data)</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-hidden rounded-lg border">
          <Table>
            <TableHeader className="bg-muted">
              <TableRow>
                <TableHead className="w-[300px]">Title</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Assignee</TableHead>
                <TableHead className="text-right">Updated</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {activities.slice(0, 10).map((item) => (
                <TableRow key={`${item.type}-${item.id}`} className="hover:bg-muted/50">
                  <TableCell>
                    <Link href={item.href} className="font-medium hover:underline hover:text-primary">
                      {item.title}
                    </Link>
                    {item.description && (
                      <p className="text-xs text-muted-foreground mt-0.5">{item.description}</p>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className={`${getTypeBadge(item.type)} capitalize text-xs`}>
                      {getTypeIcon(item.type)}
                      <span className="ml-1">{item.type}</span>
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5">
                      {getStatusIcon(item.status)}
                      <span className="text-sm capitalize">{item.status.replace('_', ' ').toLowerCase()}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    {item.userName || <span className="text-muted-foreground">—</span>}
                  </TableCell>
                  <TableCell className="text-right text-sm text-muted-foreground">
                    {formatDistanceToNow(item.timestamp, { addSuffix: true })}
                  </TableCell>
                </TableRow>
              ))}
              {activities.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                    No recent activity found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}

function RecentActivitySkeleton() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription>Loading...</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-12 bg-muted animate-pulse rounded" />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

async function TrendSection() {
  const days = 56; // 8 weeks
  const startDate = subDays(new Date(), days);
  const intervals = eachWeekOfInterval({ start: startDate, end: new Date() });

  // Fetch activities
  const activities = await prisma.activity.findMany({
    where: {
      OR: [
        { createdAt: { gte: startDate } },
        { updatedAt: { gte: startDate }, status: 'COMPLETED' },
      ],
    },
    select: {
      id: true,
      status: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  // Group by week
  const trendData = intervals.map((date) => {
    const weekStart = startOfWeek(date);
    const weekEnd = endOfWeek(date);

    const added = activities.filter(
      (a) => new Date(a.createdAt) >= weekStart && new Date(a.createdAt) <= weekEnd
    ).length;

    const completed = activities.filter(
      (a) =>
        a.status === 'COMPLETED' &&
        new Date(a.updatedAt) >= weekStart &&
        new Date(a.updatedAt) <= weekEnd
    ).length;

    return {
      period: format(date, 'MMM d'),
      added,
      completed,
    };
  });

  return (
    <TrendChart
      data={trendData}
      series={[
        { key: 'added', label: 'Added', color: 'hsl(var(--primary))' },
        { key: 'completed', label: 'Completed', color: '#22c55e' },
      ]}
      title="Activity Trends"
      description="New vs completed activities by week"
    />
  );
}

async function TeamVelocitySection() {
  const days = 30;
  const startDate = subDays(new Date(), days);
  const previousStartDate = subDays(startDate, days);

  const teams = await prisma.team.findMany({
    select: {
      id: true,
      name: true,
      activities: {
        select: {
          id: true,
          status: true,
          updatedAt: true,
        },
      },
    },
  });

  const velocityData = teams.map((team) => {
    const totalActivities = team.activities.length;

    const currentCompleted = team.activities.filter(
      (a) => a.status === 'COMPLETED' && new Date(a.updatedAt) >= startDate
    ).length;

    const previousCompleted = team.activities.filter(
      (a) =>
        a.status === 'COMPLETED' &&
        new Date(a.updatedAt) >= previousStartDate &&
        new Date(a.updatedAt) < startDate
    ).length;

    const totalCompleted = team.activities.filter(
      (a) => a.status === 'COMPLETED'
    ).length;

    const velocity = Math.round((currentCompleted / (days / 7)) * 10) / 10;

    let trend: 'up' | 'down' | 'stable' = 'stable';
    if (currentCompleted > previousCompleted * 1.1) {
      trend = 'up';
    } else if (currentCompleted < previousCompleted * 0.9) {
      trend = 'down';
    }

    return {
      teamId: team.id,
      teamName: team.name,
      totalActivities,
      completedActivities: totalCompleted,
      currentPeriodCompleted: currentCompleted,
      velocity,
      trend,
      completionRate: totalActivities > 0
        ? Math.round((totalCompleted / totalActivities) * 100)
        : 0,
    };
  });

  velocityData.sort((a, b) => b.velocity - a.velocity);

  return (
    <TeamVelocityChart
      data={velocityData}
      title="Team Velocity"
      description="Activities completed per week by team"
    />
  );
}

async function ChallengeSection() {
  const challengeStats = await prisma.challenge.groupBy({
    by: ['severity'],
    _count: { id: true },
  });

  const total = challengeStats.reduce((sum, c) => sum + c._count.id, 0);

  const severities = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
  const distributionData = severities.map((severity) => {
    const count = challengeStats.find((c) => c.severity === severity)?._count.id || 0;
    return {
      severity,
      count,
      percentage: total > 0 ? Math.round((count / total) * 100) : 0,
    };
  });

  return (
    <ChallengeDistributionChart
      data={distributionData}
      title="Challenges by Severity"
      description="Distribution of all challenges"
    />
  );
}

function QuickActionItem({
  title,
  description,
  href,
}: {
  title: string;
  description: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center justify-between rounded-lg border p-3 hover:bg-muted/50 transition-colors"
    >
      <div>
        <p className="font-medium text-sm">{title}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      <ChevronRight className="h-4 w-4 text-muted-foreground" />
    </Link>
  );
}

export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user) {
    redirect('/login');
  }

  const user = session.user;

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 lg:p-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Welcome back, {user.firstName}!
        </h1>
        <p className="text-muted-foreground">
          Here&apos;s an overview of your organization&apos;s progress
        </p>
      </div>

      {/* KPIs */}
      <Suspense fallback={<DashboardKPIsSkeleton />}>
        <DashboardKPIs />
      </Suspense>

      {/* Progress Chart - Full Width */}
      <Suspense fallback={<ProgressChartSkeleton />}>
        <ProgressSection />
      </Suspense>

      {/* Recent Activity Table - Full Width */}
      <Suspense fallback={<RecentActivitySkeleton />}>
        <RecentActivitySection />
      </Suspense>

      {/* Challenges + Quick Actions side by side */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Suspense fallback={<ChallengeDistributionChartSkeleton />}>
          <ChallengeSection />
        </Suspense>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>
              Common tasks you can perform
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <QuickActionItem
                title="Create Vision"
                description="Start a new vision with milestones"
                href="/visions/new"
              />
              <QuickActionItem
                title="View Activities"
                description="Check your assigned activities"
                href="/activities"
              />
              <QuickActionItem
                title="Team Dashboard"
                description="See your team's progress"
                href="/teams"
              />
              <QuickActionItem
                title="Monthly Review"
                description="Create or view reviews"
                href="/reviews"
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row - Activity Trends + Team Velocity */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Suspense fallback={<TrendChartSkeleton />}>
          <TrendSection />
        </Suspense>
        <Suspense fallback={<TeamVelocityChartSkeleton />}>
          <TeamVelocitySection />
        </Suspense>
      </div>
    </div>
  );
}
