/**
 * Review Detail Page
 *
 * Displays comprehensive review details with features and challenges.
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
  Users,
  Edit,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Eye,
  Clock,
} from 'lucide-react';

import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FeatureList } from '@/components/review/feature-list';

interface ReviewDetailPageProps {
  params: Promise<{ id: string }>;
}

const statusConfig: Record<
  string,
  { label: string; color: string; icon: React.ReactNode }
> = {
  DRAFT: {
    label: 'Draft',
    color: 'bg-gray-100 text-gray-700',
    icon: <Edit className="h-4 w-4" />,
  },
  IN_REVIEW: {
    label: 'In Review',
    color: 'bg-yellow-100 text-yellow-700',
    icon: <Clock className="h-4 w-4" />,
  },
  APPROVED: {
    label: 'Approved',
    color: 'bg-blue-100 text-blue-700',
    icon: <CheckCircle2 className="h-4 w-4" />,
  },
  PUBLISHED: {
    label: 'Published',
    color: 'bg-green-100 text-green-700',
    icon: <Eye className="h-4 w-4" />,
  },
};

async function ReviewDetail({ reviewId }: { reviewId: string }) {
  const session = await auth();

  if (!session?.user) {
    redirect('/login');
  }

  // Fetch review with all related data
  const review = await prisma.review.findUnique({
    where: { id: reviewId },
    include: {
      vision: {
        select: {
          id: true,
          title: true,
          status: true,
          progress: true,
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
      team: {
        select: {
          id: true,
          name: true,
          color: true,
        },
      },
      features: {
        orderBy: { order: 'asc' },
      },
      challenges: {
        select: {
          id: true,
          title: true,
          description: true,
          severity: true,
          status: true,
        },
      },
      documents: {
        select: {
          id: true,
          title: true,
          fileName: true,
          fileType: true,
          fileSize: true,
          createdAt: true,
        },
      },
      _count: {
        select: {
          features: true,
          challenges: true,
          documents: true,
          fishboneDiagrams: true,
        },
      },
    },
  });

  if (!review) {
    notFound();
  }

  const canEdit = hasPermission(session.user, 'reviews', 'update');
  const isPublished = review.status === 'PUBLISHED';

  const status = statusConfig[review.status] || statusConfig.DRAFT;

  // Serialize features for client component
  const serializedFeatures = review.features.map((f) => ({
    ...f,
    createdAt: f.createdAt.toISOString(),
  }));

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 lg:p-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/reviews">
            <ArrowLeft className="mr-1 h-4 w-4" />
            Back to Reviews
          </Link>
        </Button>
      </div>

      {/* Review Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight">{review.title}</h1>
            <Badge className={`gap-1 ${status.color}`}>
              {status.icon}
              {status.label}
            </Badge>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              {review.period}
            </span>
            <span>
              Review Date: {format(new Date(review.reviewDate), 'MMMM d, yyyy')}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link href={`/visions/${review.vision.id}`}>
              <Badge variant="secondary" className="gap-1 cursor-pointer">
                <Target className="h-3 w-3" />
                {review.vision.title}
              </Badge>
            </Link>
            {review.milestone && (
              <Badge variant="outline" className="gap-1">
                {review.milestone.label} - {review.milestone.title}
              </Badge>
            )}
            {review.team && (
              <Badge
                variant="outline"
                className="gap-1"
                style={{
                  borderColor: review.team.color || undefined,
                  color: review.team.color || undefined,
                }}
              >
                <Users className="h-3 w-3" />
                {review.team.name}
              </Badge>
            )}
          </div>
        </div>

        {/* Actions */}
        {canEdit && !isPublished && (
          <Button variant="outline" asChild>
            <Link href={`/reviews/${review.id}/edit`}>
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
              <CheckCircle2 className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-2xl font-bold">{review._count.features}</p>
                <p className="text-xs text-muted-foreground">Features</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-2xl font-bold">{review._count.challenges}</p>
                <p className="text-xs text-muted-foreground">Challenges</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-2xl font-bold">{review._count.documents}</p>
                <p className="text-xs text-muted-foreground">Documents</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Target className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-2xl font-bold">
                  {Math.round(review.vision.progress)}%
                </p>
                <p className="text-xs text-muted-foreground">Vision Progress</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Content */}
      <Tabs defaultValue="summary" className="w-full">
        <TabsList>
          <TabsTrigger value="summary">Summary</TabsTrigger>
          <TabsTrigger value="features">
            Features ({review._count.features})
          </TabsTrigger>
          <TabsTrigger value="challenges">
            Challenges ({review._count.challenges})
          </TabsTrigger>
          <TabsTrigger value="version">Version Control</TabsTrigger>
        </TabsList>

        <TabsContent value="summary" className="mt-6 space-y-6">
          {/* Summary */}
          {review.summary && (
            <Card>
              <CardHeader>
                <CardTitle>Executive Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap">{review.summary}</p>
              </CardContent>
            </Card>
          )}

          {/* Accomplishments */}
          {review.accomplishments && (
            <Card>
              <CardHeader>
                <CardTitle>Accomplishments</CardTitle>
                <CardDescription>
                  Key achievements during this review period
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap">{review.accomplishments}</p>
              </CardContent>
            </Card>
          )}

          {!review.summary && !review.accomplishments && (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <FileText className="h-12 w-12 text-muted-foreground/50" />
                <h3 className="mt-4 text-lg font-semibold">No summary yet</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Add a summary and accomplishments to this review.
                </p>
                {canEdit && !isPublished && (
                  <Button asChild className="mt-4">
                    <Link href={`/reviews/${review.id}/edit`}>
                      Edit Review
                    </Link>
                  </Button>
                )}
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="features" className="mt-6">
          <FeatureList
            reviewId={review.id}
            features={serializedFeatures}
            canEdit={canEdit}
            isPublished={isPublished}
          />
        </TabsContent>

        <TabsContent value="challenges" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Challenges</CardTitle>
              <CardDescription>
                Issues and blockers identified during this period
              </CardDescription>
            </CardHeader>
            <CardContent>
              {review.challenges.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8">
                  <AlertTriangle className="h-12 w-12 text-muted-foreground/50" />
                  <h3 className="mt-4 text-lg font-semibold">No challenges</h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    No challenges have been linked to this review.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {review.challenges.map((challenge) => (
                    <div
                      key={challenge.id}
                      className="rounded-lg border p-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="font-medium">{challenge.title}</h4>
                          {challenge.description && (
                            <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                              {challenge.description}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge
                            variant="outline"
                            className={
                              challenge.severity === 'CRITICAL'
                                ? 'border-red-500 text-red-500'
                                : challenge.severity === 'HIGH'
                                ? 'border-orange-500 text-orange-500'
                                : ''
                            }
                          >
                            {challenge.severity}
                          </Badge>
                          <Badge variant="secondary">{challenge.status}</Badge>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="version" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Version Control</CardTitle>
              <CardDescription>
                Document revisions and change history
              </CardDescription>
            </CardHeader>
            <CardContent>
              {review.versionControl ? (
                <p className="whitespace-pre-wrap">{review.versionControl}</p>
              ) : (
                <div className="flex flex-col items-center justify-center py-8">
                  <FileText className="h-12 w-12 text-muted-foreground/50" />
                  <p className="mt-4 text-sm text-muted-foreground">
                    No version control notes have been added.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ReviewLoading() {
  return (
    <div className="flex flex-1 items-center justify-center p-8">
      <div className="flex flex-col items-center gap-2">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        <p className="text-sm text-muted-foreground">Loading review...</p>
      </div>
    </div>
  );
}

export default async function ReviewDetailPage({ params }: ReviewDetailPageProps) {
  const { id } = await params;

  return (
    <Suspense fallback={<ReviewLoading />}>
      <ReviewDetail reviewId={id} />
    </Suspense>
  );
}
