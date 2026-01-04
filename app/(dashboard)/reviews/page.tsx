/**
 * Reviews List Page
 *
 * Displays all reviews with filtering and search.
 */

import { Suspense } from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Plus, Loader2, FileText, GitCompare } from 'lucide-react';

import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';
import { Button } from '@/components/ui/button';
import { ReviewCard } from '@/components/review/review-card';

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
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <FileText className="h-12 w-12 text-muted-foreground/50" />
        <h3 className="mt-4 text-lg font-semibold">No reviews found</h3>
        <p className="mt-2 text-sm text-muted-foreground max-w-sm">
          {search
            ? 'Try adjusting your search criteria.'
            : 'Start tracking progress by creating your first review.'}
        </p>
      </div>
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
    <div className="flex items-center justify-center py-12">
      <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
    </div>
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
      <div className="flex flex-wrap items-center gap-4">
        <form className="flex flex-1 gap-4">
          <select
            name="visionId"
            defaultValue={params.visionId || ''}
            className="rounded-md border px-3 py-2 text-sm"
          >
            <option value="">All Visions</option>
            {visions.map((vision) => (
              <option key={vision.id} value={vision.id}>
                {vision.title}
              </option>
            ))}
          </select>

          <select
            name="status"
            defaultValue={params.status || ''}
            className="rounded-md border px-3 py-2 text-sm"
          >
            <option value="">All Statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="IN_REVIEW">In Review</option>
            <option value="APPROVED">Approved</option>
            <option value="PUBLISHED">Published</option>
          </select>

          <input
            type="text"
            name="search"
            placeholder="Search reviews..."
            defaultValue={params.search || ''}
            className="flex-1 rounded-md border px-3 py-2 text-sm"
          />

          <Button type="submit" variant="secondary">
            Filter
          </Button>
        </form>
      </div>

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
