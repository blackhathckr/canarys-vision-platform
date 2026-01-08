/**
 * Activity Detail Page
 *
 * Displays comprehensive activity details including sub-activities,
 * dependencies, comments, and progress.
 */

import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { Suspense } from 'react';
import { format } from 'date-fns';
import {
  ArrowLeft,
  MoreVertical,
  Trash2,
  Calendar,
  Clock,
  Users,
  Eye,
  GitBranch,
  Link as LinkIcon,
  AlertCircle,
  Loader2,
} from 'lucide-react';

import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ActivityCard } from '@/components/activity/activity-card';
import { CommentsSection } from '@/components/collaboration/comments-section';
import { EditActivityDialog } from '@/components/activity/edit-activity-dialog';

interface ActivityDetailPageProps {
  params: Promise<{ id: string }>;
}

const statusConfig = {
  NOT_STARTED: { label: 'Not Started', variant: 'outline' as const, color: 'text-gray-600' },
  IN_PROGRESS: { label: 'In Progress', variant: 'default' as const, color: 'text-blue-600' },
  ON_HOLD: { label: 'On Hold', variant: 'secondary' as const, color: 'text-yellow-600' },
  COMPLETED: { label: 'Completed', variant: 'default' as const, color: 'text-green-600' },
  CANCELLED: { label: 'Cancelled', variant: 'destructive' as const, color: 'text-red-600' },
};

const priorityConfig = {
  LOW: { label: 'Low', color: 'bg-gray-100 text-gray-600' },
  MEDIUM: { label: 'Medium', color: 'bg-blue-100 text-blue-600' },
  HIGH: { label: 'High', color: 'bg-orange-100 text-orange-600' },
  CRITICAL: { label: 'Critical', color: 'bg-red-100 text-red-600' },
};

async function ActivityDetail({ activityId }: { activityId: string }) {
  const session = await auth();

  if (!session?.user) {
    redirect('/login');
  }

  // Fetch activity with all related data
  const activity = await prisma.activity.findUnique({
    where: { id: activityId },
    include: {
      vision: {
        select: {
          id: true,
          title: true,
          status: true,
        },
      },
      milestone: {
        select: {
          id: true,
          title: true,
          label: true,
          year: true,
        },
      },
      visionItem: {
        select: {
          id: true,
          title: true,
        },
      },
      team: {
        select: {
          id: true,
          name: true,
          color: true,
        },
      },
      parent: {
        select: {
          id: true,
          title: true,
        },
      },
      subActivities: {
        select: {
          id: true,
          title: true,
          description: true,
          status: true,
          priority: true,
          progress: true,
          startDate: true,
          endDate: true,
          parentId: true,
          assignedTo: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              avatar: true,
            },
          },
          _count: {
            select: {
              subActivities: true,
              comments: true,
              attachments: true,
              blockedBy: true,
              blocking: true,
            },
          },
        },
        orderBy: { createdAt: 'asc' },
      },
      assignedTo: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          avatar: true,
        },
      },
      blockedBy: {
        include: {
          dependsOn: {
            select: {
              id: true,
              title: true,
              status: true,
            },
          },
        },
      },
      blocking: {
        include: {
          activity: {
            select: {
              id: true,
              title: true,
              status: true,
            },
          },
        },
      },
      _count: {
        select: {
          subActivities: true,
          comments: true,
          attachments: true,
        },
      },
    },
  });

  if (!activity) {
    notFound();
  }

  const canEdit = hasPermission(session.user, 'activities', 'update');
  const canDelete = hasPermission(session.user, 'activities', 'delete');

  const statusCfg = statusConfig[activity.status];
  const priorityCfg = priorityConfig[activity.priority];
  const isOverdue =
    activity.endDate &&
    new Date(activity.endDate) < new Date() &&
    activity.status !== 'COMPLETED' &&
    activity.status !== 'CANCELLED';

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 lg:p-6">
      {/* Back Button */}
      <Button variant="ghost" size="sm" className="w-fit" asChild>
        <Link href="/activities">
          <ArrowLeft className="mr-1 h-4 w-4" />
          Back to Activities
        </Link>
      </Button>

      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="space-y-2 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-3xl font-bold tracking-tight">{activity.title}</h1>
            <Badge variant={statusCfg.variant} className={activity.status === 'COMPLETED' ? 'bg-green-600' : ''}>
              {statusCfg.label}
            </Badge>
            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${priorityCfg.color}`}>
              {priorityCfg.label} Priority
            </span>
          </div>

          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-sm text-muted-foreground flex-wrap">
            <Link
              href={`/visions/${activity.vision.id}`}
              className="hover:text-foreground hover:underline"
            >
              {activity.vision.title}
            </Link>
            {activity.milestone && (
              <>
                <span>/</span>
                <span>{activity.milestone.label}: {activity.milestone.title}</span>
              </>
            )}
            {activity.parent && (
              <>
                <span>/</span>
                <Link
                  href={`/activities/${activity.parent.id}`}
                  className="hover:text-foreground hover:underline"
                >
                  {activity.parent.title}
                </Link>
              </>
            )}
          </div>

          {/* Description */}
          {activity.description && (
            <p className="max-w-3xl text-muted-foreground">
              {activity.description}
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {canEdit && (
            <EditActivityDialog
              activity={{
                id: activity.id,
                title: activity.title,
                description: activity.description,
                visionId: activity.vision.id,
                milestoneId: activity.milestoneId,
                visionItemId: activity.visionItemId,
                teamId: activity.teamId,
                parentId: activity.parentId,
                status: activity.status,
                priority: activity.priority,
                progress: activity.progress,
                startDate: activity.startDate?.toISOString() || null,
                endDate: activity.endDate?.toISOString() || null,
                estimatedHours: activity.estimatedHours,
                actualHours: activity.actualHours,
                assignedToId: activity.assignedToId,
              }}
            />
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
                  Delete Activity
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>

      {/* Stats and Progress */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Progress</span>
                <span className="text-2xl font-bold">{activity.progress}%</span>
              </div>
              <Progress value={activity.progress} className="h-2" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Calendar className={`h-5 w-5 ${isOverdue ? 'text-red-600' : 'text-muted-foreground'}`} />
              <div>
                <p className={`text-sm ${isOverdue ? 'text-red-600 font-medium' : 'text-muted-foreground'}`}>
                  {isOverdue ? 'Overdue' : 'Due Date'}
                </p>
                <p className="font-semibold">
                  {activity.endDate
                    ? format(new Date(activity.endDate), 'MMM d, yyyy')
                    : 'Not set'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Hours</p>
                <p className="font-semibold">
                  {activity.actualHours || 0} / {activity.estimatedHours || 0}h
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <GitBranch className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Sub-activities</p>
                <p className="font-semibold">{activity._count.subActivities}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Assignee and Team */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Assigned To</CardTitle>
          </CardHeader>
          <CardContent>
            {activity.assignedTo ? (
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarImage src={activity.assignedTo.avatar || undefined} />
                  <AvatarFallback>
                    {activity.assignedTo.firstName[0]}
                    {activity.assignedTo.lastName[0]}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium">
                    {activity.assignedTo.firstName} {activity.assignedTo.lastName}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {activity.assignedTo.email}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-muted-foreground">Unassigned</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Team</CardTitle>
          </CardHeader>
          <CardContent>
            {activity.team ? (
              <div className="flex items-center gap-3">
                <div
                  className="h-10 w-10 rounded-lg"
                  style={{ backgroundColor: activity.team.color || '#6B7280' }}
                />
                <div>
                  <Link
                    href={`/teams/${activity.team.id}`}
                    className="font-medium hover:underline"
                  >
                    {activity.team.name}
                  </Link>
                </div>
              </div>
            ) : (
              <p className="text-muted-foreground">No team assigned</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="subactivities" className="w-full">
        <TabsList>
          <TabsTrigger value="subactivities">
            Sub-activities ({activity._count.subActivities})
          </TabsTrigger>
          <TabsTrigger value="dependencies">
            Dependencies ({activity.blockedBy.length + activity.blocking.length})
          </TabsTrigger>
          <TabsTrigger value="comments">
            Comments ({activity._count.comments})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="subactivities" className="mt-6">
          {activity.subActivities.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <GitBranch className="h-12 w-12 text-muted-foreground/50" />
                <h3 className="mt-4 text-lg font-semibold">No sub-activities</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Break down this activity into smaller tasks.
                </p>
                {canEdit && (
                  <Button asChild className="mt-4">
                    <Link href={`/activities/new?parentId=${activity.id}&visionId=${activity.vision.id}`}>
                      Create Sub-activity
                    </Link>
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {activity.subActivities.map((sub) => (
                <ActivityCard
                  key={sub.id}
                  activity={{
                    ...sub,
                    vision: null,
                    milestone: null,
                    team: null,
                  }}
                  showVision={false}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="dependencies" className="mt-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Blocked By */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-red-600" />
                  Blocked By ({activity.blockedBy.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {activity.blockedBy.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No blocking dependencies
                  </p>
                ) : (
                  <div className="space-y-2">
                    {activity.blockedBy.map((dep) => (
                      <Link
                        key={dep.id}
                        href={`/activities/${dep.dependsOn.id}`}
                        className="flex items-center justify-between rounded-lg border p-3 hover:bg-muted"
                      >
                        <span className="font-medium">{dep.dependsOn.title}</span>
                        <Badge
                          variant={statusConfig[dep.dependsOn.status as keyof typeof statusConfig].variant}
                          className={dep.dependsOn.status === 'COMPLETED' ? 'bg-green-600' : ''}
                        >
                          {statusConfig[dep.dependsOn.status as keyof typeof statusConfig].label}
                        </Badge>
                      </Link>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Blocking */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <LinkIcon className="h-4 w-4 text-blue-600" />
                  Blocking ({activity.blocking.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {activity.blocking.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Not blocking any activities
                  </p>
                ) : (
                  <div className="space-y-2">
                    {activity.blocking.map((dep) => (
                      <Link
                        key={dep.id}
                        href={`/activities/${dep.activity.id}`}
                        className="flex items-center justify-between rounded-lg border p-3 hover:bg-muted"
                      >
                        <span className="font-medium">{dep.activity.title}</span>
                        <Badge
                          variant={statusConfig[dep.activity.status as keyof typeof statusConfig].variant}
                          className={dep.activity.status === 'COMPLETED' ? 'bg-green-600' : ''}
                        >
                          {statusConfig[dep.activity.status as keyof typeof statusConfig].label}
                        </Badge>
                      </Link>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="comments" className="mt-6">
          <Card>
            <CardContent className="py-6">
              <CommentsSection
                entityType="activity"
                entityId={activity.id}
                currentUserId={session.user.id}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ActivityLoading() {
  return (
    <div className="flex flex-1 items-center justify-center p-8">
      <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
    </div>
  );
}

export default async function ActivityDetailPage({
  params,
}: ActivityDetailPageProps) {
  const { id } = await params;

  return (
    <Suspense fallback={<ActivityLoading />}>
      <ActivityDetail activityId={id} />
    </Suspense>
  );
}
