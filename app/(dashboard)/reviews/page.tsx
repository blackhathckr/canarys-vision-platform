/**
 * Reviews List Page
 *
 * Displays all reviews with filtering and search.
 */

import { Suspense } from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Plus, GitCompare } from 'lucide-react';

import { auth } from '@/lib/auth/auth-options';
import { PageLoader } from '@/components/ui/page-loader';
import { EmptyState } from '@/components/ui/empty-state';
import reviewsLottie from '@/assets/lotties/reviews.json';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';
import { Button } from '@/components/ui/button';
import { ReviewCard } from '@/components/review/review-card';
import { ReviewFilters } from '@/components/review/review-filters';

interface ReviewsPageProps {
  searchParams: Promise<{
    visionId?: string;
    status?: string;
    search?: string;
    page?: string;
  }>;
}

async function ReviewsList({
  visionId,
  status,
  search,
  page,
}: {
  visionId?: string;
  status?: string;
  search?: string;
  page: number;
}) {
  const pageSize = 12;

  // Build where clause
  const where: Record<string, unknown> = {};

  if (visionId) {
    where.visionId = visionId;
  }

  if (status) {
    where.status = status;
  }

  if (search) {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { summary: { contains: search, mode: 'insensitive' } },
      { period: { contains: search, mode: 'insensitive' } },
    ];
  }

  // Fetch reviews
  const [reviews, total] = await Promise.all([
    prisma.review.findMany({
      where,
      orderBy: { reviewDate: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        vision: {
          select: { id: true, title: true },
        },
        milestone: {
          select: { id: true, title: true, label: true },
        },
        team: {
          select: { id: true, name: true, color: true },
        },
        _count: {
          select: {
            features: true,
            challenges: true,
            documents: true,
          },
        },
      },
    }),
    prisma.review.count({ where }),
  ]);

  const totalPages = Math.ceil(total / pageSize);

  if (reviews.length === 0) {
    return (
      <EmptyState
        lottieData={reviewsLottie}
        title="No reviews found"
        description={
          search
            ? 'Try adjusting your search criteria.'
            : 'Start tracking progress by creating your first review.'
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Reviews Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {reviews.map((review) => (
          <ReviewCard
            key={review.id}
            review={{
              ...review,
              reviewDate: review.reviewDate.toISOString(),
            }}
          />
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          {page > 1 && (
            <Button variant="outline" size="sm" asChild>
              <Link
                href={`/reviews?page=${page - 1}${visionId ? `&visionId=${visionId}` : ''}${status ? `&status=${status}` : ''}${search ? `&search=${search}` : ''}`}
              >
                Previous
              </Link>
            </Button>
          )}
          <span className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          {page < totalPages && (
            <Button variant="outline" size="sm" asChild>
              <Link
                href={`/reviews?page=${page + 1}${visionId ? `&visionId=${visionId}` : ''}${status ? `&status=${status}` : ''}${search ? `&search=${search}` : ''}`}
              >
                Next
              </Link>
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

function ReviewsLoading() {
  return (
    <PageLoader
      lottieData={reviewsLottie}
      text="Loading reviews..."
    />
  );
}

export default async function ReviewsPage({ searchParams }: ReviewsPageProps) {
  const session = await auth();

  if (!session?.user) {
    redirect('/login');
  }

  const params = await searchParams;
  const page = parseInt(params.page || '1', 10);

  const canCreate = hasPermission(session.user, 'reviews', 'create');

  // Fetch visions for filter
  const visions = await prisma.vision.findMany({
    where: { status: { not: 'ARCHIVED' } },
    select: { id: true, title: true },
    orderBy: { title: 'asc' },
  });

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 lg:p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Reviews</h1>
          <p className="text-muted-foreground">
            Track progress and document achievements periodically.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" asChild>
            <Link href="/reviews/compare">
              <GitCompare className="mr-2 h-4 w-4" />
              Compare
            </Link>
          </Button>
          {canCreate && (
            <Button asChild>
              <Link href="/reviews/new">
                <Plus className="mr-2 h-4 w-4" />
                New Review
              </Link>
            </Button>
          )}
        </div>
      </div>

      {/* Filters */}
      <ReviewFilters visions={visions} />

      {/* Reviews List */}
      <Suspense fallback={<ReviewsLoading />}>
        <ReviewsList
          visionId={params.visionId}
          status={params.status}
          search={params.search}
          page={page}
        />
      </Suspense>
    </div>
  );
}
