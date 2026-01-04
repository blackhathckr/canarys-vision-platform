/**
 * Fishbone Diagrams List Page
 *
 * Displays all fishbone diagrams with filtering and search.
 */

import { Suspense } from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Plus, Loader2, AlertTriangle } from 'lucide-react';

import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';
import { Button } from '@/components/ui/button';
import { FishboneCard } from '@/components/fishbone/fishbone-card';

interface FishbonePageProps {
  searchParams: Promise<{
    reviewId?: string;
    search?: string;
    page?: string;
  }>;
}

async function FishboneList({
  reviewId,
  search,
  page,
}: {
  reviewId?: string;
  search?: string;
  page: number;
}) {
  const pageSize = 12;

  // Build where clause
  const where: Record<string, unknown> = {};

  if (reviewId) {
    where.reviewId = reviewId;
  }

  if (search) {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { problem: { contains: search, mode: 'insensitive' } },
    ];
  }

  // Fetch diagrams
  const [diagrams, total] = await Promise.all([
    prisma.fishboneDiagram.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        review: {
          select: { id: true, title: true, period: true },
        },
        categories: {
          orderBy: { order: 'asc' },
          include: {
            _count: {
              select: { items: true },
            },
          },
        },
        _count: {
          select: { categories: true },
        },
      },
    }),
    prisma.fishboneDiagram.count({ where }),
  ]);

  const totalPages = Math.ceil(total / pageSize);

  // Serialize for client components
  const serializedDiagrams = diagrams.map((d) => ({
    ...d,
    createdAt: d.createdAt.toISOString(),
    updatedAt: d.updatedAt.toISOString(),
  }));

  if (diagrams.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <AlertTriangle className="h-12 w-12 text-muted-foreground/50" />
        <h3 className="mt-4 text-lg font-semibold">No diagrams found</h3>
        <p className="mt-2 text-sm text-muted-foreground max-w-sm">
          {search
            ? 'Try adjusting your search criteria.'
            : 'Create your first fishbone diagram to analyze root causes.'}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Diagrams Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {serializedDiagrams.map((diagram) => (
          <FishboneCard key={diagram.id} diagram={diagram} />
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          {page > 1 && (
            <Button variant="outline" size="sm" asChild>
              <Link
                href={`/fishbone?page=${page - 1}${reviewId ? `&reviewId=${reviewId}` : ''}${search ? `&search=${search}` : ''}`}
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
                href={`/fishbone?page=${page + 1}${reviewId ? `&reviewId=${reviewId}` : ''}${search ? `&search=${search}` : ''}`}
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

function FishboneLoading() {
  return (
    <div className="flex items-center justify-center py-12">
      <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
    </div>
  );
}

export default async function FishbonePage({
  searchParams,
}: FishbonePageProps) {
  const session = await auth();

  if (!session?.user) {
    redirect('/login');
  }

  const params = await searchParams;
  const page = parseInt(params.page || '1', 10);

  const canCreate = hasPermission(session.user, 'reviews', 'create');

  // Fetch reviews for filter
  const reviews = await prisma.review.findMany({
    select: { id: true, title: true, period: true },
    orderBy: { reviewDate: 'desc' },
    take: 50,
  });

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 lg:p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Fishbone Diagrams</h1>
          <p className="text-muted-foreground">
            Root cause analysis using Ishikawa diagrams.
          </p>
        </div>

        {canCreate && (
          <Button asChild>
            <Link href="/fishbone/new">
              <Plus className="mr-2 h-4 w-4" />
              New Diagram
            </Link>
          </Button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4">
        <form className="flex flex-1 gap-4">
          <select
            name="reviewId"
            defaultValue={params.reviewId || ''}
            className="rounded-md border px-3 py-2 text-sm"
          >
            <option value="">All Reviews</option>
            {reviews.map((review) => (
              <option key={review.id} value={review.id}>
                {review.period} - {review.title}
              </option>
            ))}
          </select>

          <input
            type="text"
            name="search"
            placeholder="Search diagrams..."
            defaultValue={params.search || ''}
            className="flex-1 rounded-md border px-3 py-2 text-sm"
          />

          <Button type="submit" variant="secondary">
            Filter
          </Button>
        </form>
      </div>

      {/* Diagrams List */}
      <Suspense fallback={<FishboneLoading />}>
        <FishboneList
          reviewId={params.reviewId}
          search={params.search}
          page={page}
        />
      </Suspense>
    </div>
  );
}
