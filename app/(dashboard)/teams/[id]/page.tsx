/**
 * Team Detail Page
 *
 * Displays comprehensive team details including members,
 * sub-teams, and activity statistics.
 */

import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { Suspense } from 'react';
import {
  ArrowLeft,
  Edit,
  MoreVertical,
  Trash2,
  Users,
  FolderTree,
  Activity,
  Eye,
  Loader2,
} from 'lucide-react';

import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { TeamMemberList } from '@/components/team/team-member-list';
import { TeamCard } from '@/components/team/team-card';
import { TeamPerformance } from '@/components/team/team-performance';
import { ActivityList } from '@/components/activity/activity-list';

interface TeamDetailPageProps {
  params: Promise<{ id: string }>;
}

async function TeamDetail({ teamId }: { teamId: string }) {
  const session = await auth();

  if (!session?.user) {
    redirect('/login');
  }

  // Fetch team with all related data
  const team = await prisma.team.findUnique({
    where: { id: teamId },
    include: {
      vision: {
        select: {
          id: true,
          title: true,
          status: true,
          progress: true,
        },
      },
      parent: {
        select: {
          id: true,
          name: true,
          color: true,
        },
      },
      subTeams: {
        select: {
          id: true,
          name: true,
          description: true,
          color: true,
          _count: {
            select: { members: true, subTeams: true, activities: true },
          },
        },
      },
      members: {
        select: {
          id: true,
          role: true,
          joinedAt: true,
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              avatar: true,
              role: true,
            },
          },
        },
        orderBy: [{ role: 'asc' }, { joinedAt: 'asc' }],
      },
      _count: {
        select: {
          members: true,
          subTeams: true,
          activities: true,
          reviews: true,
        },
      },
    },
  });

  if (!team) {
    notFound();
  }

  // Get activity statistics
  const activityStats = await prisma.activity.groupBy({
    by: ['status'],
    where: { teamId },
    _count: { status: true },
  });

  const stats = {
    totalActivities: team._count.activities,
    completedActivities:
      activityStats.find((s) => s.status === 'COMPLETED')?._count?.status || 0,
    inProgressActivities:
      activityStats.find((s) => s.status === 'IN_PROGRESS')?._count?.status || 0,
    notStartedActivities:
      activityStats.find((s) => s.status === 'NOT_STARTED')?._count?.status || 0,
  };

  const canEdit = hasPermission(session.user, 'teams', 'update');
  const canDelete = hasPermission(session.user, 'teams', 'delete');

  // Serialize for client components
  const serializedMembers = team.members.map((m) => ({
    ...m,
    joinedAt: m.joinedAt.toISOString(),
  }));

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 lg:p-6">
      {/* Back Button */}
      <Button variant="ghost" size="sm" className="w-fit" asChild>
        <Link href="/teams">
          <ArrowLeft className="mr-1 h-4 w-4" />
          Back to Teams
        </Link>
      </Button>

      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="flex items-start gap-4">
          {/* Color */}
          <div
            className="mt-1 h-10 w-10 shrink-0 rounded-lg"
            style={{ backgroundColor: team.color || '#6B7280' }}
          />

          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight">{team.name}</h1>

            {/* Parent Team */}
            {team.parent && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <FolderTree className="h-4 w-4" />
                Part of{' '}
                <Link
                  href={`/teams/${team.parent.id}`}
                  className="font-medium text-foreground hover:underline"
                >
                  {team.parent.name}
                </Link>
              </div>
            )}

            {/* Description */}
            {team.description && (
              <p className="max-w-2xl text-muted-foreground">
                {team.description}
              </p>
            )}

            {/* Vision Badge */}
            {team.vision && (
              <Link href={`/visions/${team.vision.id}`}>
                <Badge variant="secondary" className="gap-1 cursor-pointer">
                  <Eye className="h-3 w-3" />
                  {team.vision.title}
                </Badge>
              </Link>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {canEdit && (
            <Button variant="outline" asChild>
              <Link href={`/teams/${team.id}/edit`}>
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </Link>
            </Button>
          )}

          {canDelete && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete Team
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-2xl font-bold">{team._count.members}</p>
                <p className="text-xs text-muted-foreground">Members</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <FolderTree className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-2xl font-bold">{team._count.subTeams}</p>
                <p className="text-xs text-muted-foreground">Sub-teams</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-2xl font-bold">{stats.totalActivities}</p>
                <p className="text-xs text-muted-foreground">Activities</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-2xl font-bold">{stats.completedActivities}</p>
                <p className="text-xs text-muted-foreground">Completed</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="members" className="w-full">
        <TabsList>
          <TabsTrigger value="members">
            Members ({team._count.members})
          </TabsTrigger>
          <TabsTrigger value="subteams">
            Sub-teams ({team._count.subTeams})
          </TabsTrigger>
          <TabsTrigger value="activities">
            Activities ({team._count.activities})
          </TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
        </TabsList>

        <TabsContent value="members" className="mt-6">
          <TeamMemberList
            teamId={team.id}
            members={serializedMembers}
            canEdit={canEdit}
          />
        </TabsContent>

        <TabsContent value="subteams" className="mt-6">
          {team.subTeams.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <FolderTree className="h-12 w-12 text-muted-foreground/50" />
                <h3 className="mt-4 text-lg font-semibold">No sub-teams</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  This team doesn&apos;t have any sub-teams yet.
                </p>
                {canEdit && (
                  <Button asChild className="mt-4">
                    <Link href={`/teams/new?parentId=${team.id}`}>
                      Create Sub-team
                    </Link>
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {team.subTeams.map((subTeam) => (
                <TeamCard
                  key={subTeam.id}
                  team={{
                    ...subTeam,
                    parent: { id: team.id, name: team.name },
                    vision: team.vision,
                  }}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="activities" className="mt-6">
          <ActivityList
            teamId={team.id}
            canCreate={canEdit}
            showFilters={true}
          />
        </TabsContent>

        <TabsContent value="performance" className="mt-6">
          <TeamPerformance teamId={team.id} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function TeamLoading() {
  return (
    <div className="flex flex-1 items-center justify-center p-8">
      <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
    </div>
  );
}

export default async function TeamDetailPage({ params }: TeamDetailPageProps) {
  const { id } = await params;

  return (
    <Suspense fallback={<TeamLoading />}>
      <TeamDetail teamId={id} />
    </Suspense>
  );
}
