/**
 * Challenge Detail Page
 *
 * Displays comprehensive challenge details with impact and mitigation.
 */

import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { Suspense } from 'react';
import { format } from 'date-fns';
import {
  ArrowLeft,
  Loader2,
  Calendar,
  Target,
  FileText,
  Edit,
  AlertTriangle,
  CheckCircle2,
  Clock,
  MessageSquare,
  User,
} from 'lucide-react';

import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  severityConfig,
  challengeStatusConfig,
  type Severity,
  type ChallengeStatus,
} from '@/lib/validations/challenge';
import { CommentsSection } from '@/components/collaboration';

interface ChallengeDetailPageProps {
  params: Promise<{ id: string }>;
}

async function ChallengeDetail({ challengeId }: { challengeId: string }) {
  const session = await auth();

  if (!session?.user) {
    redirect('/login');
  }

  // Fetch challenge with all related data
  const challenge = await prisma.challenge.findUnique({
    where: { id: challengeId },
    include: {
      vision: {
        select: {
          id: true,
          title: true,
          status: true,
        },
      },
      review: {
        select: {
          id: true,
          title: true,
          period: true,
          status: true,
        },
      },
      comments: {
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              avatar: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      },
      fishboneItems: {
        include: {
          category: {
            include: {
              diagram: {
                select: {
                  id: true,
                  title: true,
                },
              },
            },
          },
        },
      },
      _count: {
        select: {
          comments: true,
          fishboneItems: true,
        },
      },
    },
  });

  if (!challenge) {
    notFound();
  }

  const canEdit = hasPermission(session.user, 'challenges', 'update');
  const severity = severityConfig[challenge.severity as Severity];
  const status = challengeStatusConfig[challenge.status as ChallengeStatus];

  // Calculate days open
  const daysOpen = challenge.resolvedDate
    ? Math.ceil(
        (new Date(challenge.resolvedDate).getTime() -
          new Date(challenge.identifiedDate).getTime()) /
          (1000 * 60 * 60 * 24)
      )
    : Math.ceil(
        (Date.now() - new Date(challenge.identifiedDate).getTime()) /
          (1000 * 60 * 60 * 24)
      );

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 lg:p-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/challenges">
            <ArrowLeft className="mr-1 h-4 w-4" />
            Back to Challenges
          </Link>
        </Button>
      </div>

      {/* Challenge Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div
              className={cn(
                'flex h-12 w-12 items-center justify-center rounded-lg',
                severity.bgColor
              )}
            >
              <AlertTriangle className={cn('h-6 w-6', severity.color)} />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">
                {challenge.title}
              </h1>
              <div className="flex items-center gap-2 mt-1">
                <Badge className={cn(status.bgColor, status.color)}>
                  {status.label}
                </Badge>
                <Badge
                  variant="outline"
                  className={cn(severity.borderColor, severity.color)}
                >
                  {severity.label} Severity
                </Badge>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              Identified:{' '}
              {format(new Date(challenge.identifiedDate), 'MMMM d, yyyy')}
            </span>
            {challenge.resolvedDate && (
              <span className="flex items-center gap-1">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                Resolved:{' '}
                {format(new Date(challenge.resolvedDate), 'MMMM d, yyyy')}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {challenge.vision && (
              <Link href={`/visions/${challenge.vision.id}`}>
                <Badge variant="secondary" className="gap-1 cursor-pointer">
                  <Target className="h-3 w-3" />
                  {challenge.vision.title}
                </Badge>
              </Link>
            )}
            {challenge.review && (
              <Link href={`/reviews/${challenge.review.id}`}>
                <Badge variant="outline" className="gap-1 cursor-pointer">
                  <FileText className="h-3 w-3" />
                  {challenge.review.period}
                </Badge>
              </Link>
            )}
          </div>
        </div>

        {/* Actions */}
        {canEdit && (
          <Button variant="outline" asChild>
            <Link href={`/challenges/${challenge.id}/edit`}>
              <Edit className="mr-2 h-4 w-4" />
              Edit
            </Link>
          </Button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-2xl font-bold">{daysOpen}</p>
                <p className="text-xs text-muted-foreground">
                  Days {challenge.resolvedDate ? 'Open' : 'Active'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-2xl font-bold">{challenge._count.comments}</p>
                <p className="text-xs text-muted-foreground">Comments</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-2xl font-bold">
                  {challenge._count.fishboneItems}
                </p>
                <p className="text-xs text-muted-foreground">Fishbone Links</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <User className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-2xl font-bold">
                  {challenge.assignedToId ? 'Assigned' : 'Unassigned'}
                </p>
                <p className="text-xs text-muted-foreground">Status</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Content */}
      <Tabs defaultValue="details" className="w-full">
        <TabsList>
          <TabsTrigger value="details">Details</TabsTrigger>
          <TabsTrigger value="impact">Impact & Mitigation</TabsTrigger>
          <TabsTrigger value="comments">
            Comments ({challenge._count.comments})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="details" className="mt-6 space-y-6">
          {/* Description */}
          <Card>
            <CardHeader>
              <CardTitle>Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap">{challenge.description}</p>
            </CardContent>
          </Card>

          {/* Timeline */}
          <Card>
            <CardHeader>
              <CardTitle>Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100">
                    <Calendar className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium">Identified</p>
                    <p className="text-sm text-muted-foreground">
                      {format(
                        new Date(challenge.identifiedDate),
                        'MMMM d, yyyy'
                      )}
                    </p>
                  </div>
                </div>

                {challenge.resolvedDate && (
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100">
                      <CheckCircle2 className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <p className="font-medium">Resolved</p>
                      <p className="text-sm text-muted-foreground">
                        {format(
                          new Date(challenge.resolvedDate),
                          'MMMM d, yyyy'
                        )}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="impact" className="mt-6 space-y-6">
          {/* Impact */}
          <Card>
            <CardHeader>
              <CardTitle>Impact Analysis</CardTitle>
              <CardDescription>
                Potential impact if this challenge is not addressed
              </CardDescription>
            </CardHeader>
            <CardContent>
              {challenge.impact ? (
                <p className="whitespace-pre-wrap">{challenge.impact}</p>
              ) : (
                <p className="text-sm text-muted-foreground italic">
                  No impact analysis has been documented.
                </p>
              )}
            </CardContent>
          </Card>

          {/* Mitigation */}
          <Card>
            <CardHeader>
              <CardTitle>Mitigation Strategy</CardTitle>
              <CardDescription>
                How this challenge will be addressed
              </CardDescription>
            </CardHeader>
            <CardContent>
              {challenge.mitigation ? (
                <p className="whitespace-pre-wrap">{challenge.mitigation}</p>
              ) : (
                <p className="text-sm text-muted-foreground italic">
                  No mitigation strategy has been documented.
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="comments" className="mt-6">
          <CommentsSection
            entityType="challenge"
            entityId={challenge.id}
            currentUserId={session.user.id}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ChallengeLoading() {
  return (
    <div className="flex flex-1 items-center justify-center p-8">
      <div className="flex flex-col items-center gap-2">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        <p className="text-sm text-muted-foreground">Loading challenge...</p>
      </div>
    </div>
  );
}

export default async function ChallengeDetailPage({
  params,
}: ChallengeDetailPageProps) {
  const { id } = await params;

  return (
    <Suspense fallback={<ChallengeLoading />}>
      <ChallengeDetail challengeId={id} />
    </Suspense>
  );
}
