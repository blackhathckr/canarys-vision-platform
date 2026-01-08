/**
 * Visions List Page
 *
 * Displays all visions with filtering, sorting, and pagination.
 * Only accessible to authenticated users.
 * Uses dialog-based creation instead of separate /new page.
 */

import Link from 'next/link';
import { Suspense } from 'react';

import { auth } from '@/lib/auth/auth-options';
import { PageLoader } from '@/components/ui/page-loader';
import { EmptyState } from '@/components/ui/empty-state';
import visionsLottie from '@/assets/lotties/visions.json';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';
import { Button } from '@/components/ui/button';
import { VisionCard } from '@/components/vision/vision-card';
import { VisionFilters } from '@/components/vision/vision-filters';
import { CreateVisionDialog } from '@/components/vision/create-vision-dialog';

import type { VisionStatus } from '@/lib/validations/vision';

interface VisionsPageProps {
  searchParams: Promise<{
    search?: string;
    status?: VisionStatus;
    page?: string;
    limit?: string;
    sortBy?: string;
    sortOrder?: string;
  }>;
}

async function VisionsList({
  searchParams,
}: {
  searchParams: VisionsPageProps['searchParams'];
}) {
  const params = await searchParams;
  const session = await auth();

  if (!session?.user) {
    return null;
  }

  // Parse query params
  const page = parseInt(params.page || '1', 10);
  const limit = parseInt(params.limit || '12', 10);
  const sortBy = params.sortBy || 'createdAt';
  const sortOrder = (params.sortOrder || 'desc') as 'asc' | 'desc';

  // Build where clause
  const where: {
    OR?: { title: { contains: string; mode: 'insensitive' }; }[] | { description: { contains: string; mode: 'insensitive' }; }[];
    status?: VisionStatus;
  } = {};

  if (params.search) {
    where.OR = [
      { title: { contains: params.search, mode: 'insensitive' } },
      { description: { contains: params.search, mode: 'insensitive' } },
    ];
  }

  if (params.status) {
    where.status = params.status;
  }

  // Fetch visions
  const [visions, totalCount] = await Promise.all([
    prisma.vision.findMany({
      where,
      select: {
        id: true,
        title: true,
        description: true,
        startYear: true,
        endYear: true,
        status: true,
        progress: true,
        createdAt: true,
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatar: true,
          },
        },
        _count: {
          select: {
            items: true,
            milestones: true,
            teams: true,
            activities: true,
          },
        },
      },
      orderBy: { [sortBy]: sortOrder },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.vision.count({ where }),
  ]);

  const totalPages = Math.ceil(totalCount / limit);
  const canCreate = hasPermission(session.user, 'visions', 'create');

  if (visions.length === 0) {
    return (
      <EmptyState
        lottieData={visionsLottie}
        title="No visions found"
        description={
          params.search || params.status
            ? 'Try adjusting your filters to find what you\'re looking for.'
            : 'Get started by creating your first vision.'
        }
        action={
          canCreate && !params.search && !params.status ? (
            <CreateVisionDialog />
          ) : undefined
        }
      />
    );
  }

  return (
    <>
      {/* Vision Grid */}
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {visions.map((vision) => (
          <VisionCard
            key={vision.id}
            vision={{
              ...vision,
              createdAt: vision.createdAt.toISOString(),
            }}
          />
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-8 flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Showing {(page - 1) * limit + 1} to{' '}
            {Math.min(page * limit, totalCount)} of {totalCount} visions
          </p>
          <div className="flex gap-2">
            {page > 1 && (
              <Button variant="outline" size="sm" asChild>
                <Link
                  href={{
                    pathname: '/visions',
                    query: { ...params, page: page - 1 },
                  }}
                >
                  Previous
                </Link>
              </Button>
            )}
            {page < totalPages && (
              <Button variant="outline" size="sm" asChild>
                <Link
                  href={{
                    pathname: '/visions',
                    query: { ...params, page: page + 1 },
                  }}
                >
                  Next
                </Link>
              </Button>
            )}
          </div>
        </div>
      )}
    </>
  );
}

function VisionsLoading() {
  return (
    <PageLoader
      lottieData={visionsLottie}
      text="Loading visions..."
    />
  );
}

export default async function VisionsPage({ searchParams }: VisionsPageProps) {
  const session = await auth();

  if (!session?.user) {
    return null;
  }

  const params = await searchParams;
  const canCreate = hasPermission(session.user, 'visions', 'create');

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 lg:p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Visions</h1>
          <p className="text-muted-foreground">
            Manage and track your company visions and their progress
          </p>
        </div>
        {canCreate && <CreateVisionDialog />}
      </div>

      {/* Filters */}
      <VisionFilters
        currentFilters={{
          search: params.search,
          status: params.status,
          sortBy: params.sortBy,
          sortOrder: params.sortOrder,
        }}
      />

      {/* Visions List */}
      <Suspense fallback={<VisionsLoading />}>
        <VisionsList searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
