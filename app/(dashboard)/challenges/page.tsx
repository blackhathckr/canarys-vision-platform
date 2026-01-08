/**
 * Challenges List Page
 *
 * Displays all challenges with filtering, search, and Kanban view.
 */

import { Suspense } from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Plus, LayoutGrid, List } from 'lucide-react';

import { auth } from '@/lib/auth/auth-options';
import { PageLoader } from '@/components/ui/page-loader';
import challengesLottie from '@/assets/lotties/challenges.json';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';
import { Button } from '@/components/ui/button';
import { ChallengeList, ChallengeStats } from '@/components/challenge/challenge-list';
import { ChallengeBoardWithState } from '@/components/challenge/challenge-board';
import { ChallengeFilters } from '@/components/challenge/challenge-filters';

interface ChallengesPageProps {
  searchParams: Promise<{
    visionId?: string;
    status?: string;
    severity?: string;
    search?: string;
    view?: string;
    page?: string;
  }>;
}

async function ChallengesContent({
  visionId,
  status,
  severity,
  search,
  view,
  page,
  canEdit,
  canDelete,
}: {
  visionId?: string;
  status?: string;
  severity?: string;
  search?: string;
  view: string;
  page: number;
  canEdit: boolean;
  canDelete: boolean;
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

  if (severity) {
    where.severity = severity;
  }

  if (search) {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
    ];
  }

  // Fetch challenges
  const [challenges, total] = await Promise.all([
    prisma.challenge.findMany({
      where,
      orderBy: [{ severity: 'desc' }, { createdAt: 'desc' }],
      skip: view === 'board' ? 0 : (page - 1) * pageSize,
      take: view === 'board' ? 100 : pageSize,
      include: {
        vision: {
          select: { id: true, title: true },
        },
        review: {
          select: { id: true, title: true, period: true },
        },
        _count: {
          select: {
            comments: true,
            fishboneItems: true,
          },
        },
      },
    }),
    prisma.challenge.count({ where }),
  ]);

  const totalPages = Math.ceil(total / pageSize);

  // Serialize for client components
  const serializedChallenges = challenges.map((c) => ({
    ...c,
    identifiedDate: c.identifiedDate.toISOString(),
    resolvedDate: c.resolvedDate?.toISOString() || null,
    createdAt: c.createdAt.toISOString(),
    updatedAt: c.updatedAt.toISOString(),
  }));

  if (view === 'board') {
    return (
      <ChallengeBoardWithState
        initialChallenges={serializedChallenges}
        canEdit={canEdit}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      <ChallengeStats challenges={serializedChallenges} />

      {/* List */}
      <ChallengeList
        challenges={serializedChallenges}
        canEdit={canEdit}
        canDelete={canDelete}
      />

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          {page > 1 && (
            <Button variant="outline" size="sm" asChild>
              <Link
                href={`/challenges?page=${page - 1}${visionId ? `&visionId=${visionId}` : ''}${status ? `&status=${status}` : ''}${severity ? `&severity=${severity}` : ''}${search ? `&search=${search}` : ''}&view=${view}`}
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
                href={`/challenges?page=${page + 1}${visionId ? `&visionId=${visionId}` : ''}${status ? `&status=${status}` : ''}${severity ? `&severity=${severity}` : ''}${search ? `&search=${search}` : ''}&view=${view}`}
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

function ChallengesLoading() {
  return (
    <PageLoader
      lottieData={challengesLottie}
      text="Loading challenges..."
    />
  );
}

export default async function ChallengesPage({
  searchParams,
}: ChallengesPageProps) {
  const session = await auth();

  if (!session?.user) {
    redirect('/login');
  }

  const params = await searchParams;
  const page = parseInt(params.page || '1', 10);
  const view = params.view || 'list';

  const canCreate = hasPermission(session.user, 'challenges', 'create');
  const canEdit = hasPermission(session.user, 'challenges', 'update');
  const canDelete = hasPermission(session.user, 'challenges', 'delete');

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
          <h1 className="text-2xl font-bold tracking-tight">Challenges</h1>
          <p className="text-muted-foreground">
            Track and manage challenges across your visions.
          </p>
        </div>

        {canCreate && (
          <Button asChild>
            <Link href="/challenges/new">
              <Plus className="mr-2 h-4 w-4" />
              New Challenge
            </Link>
          </Button>
        )}
      </div>

      {/* View Toggle & Filters */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        {/* Filters */}
        <ChallengeFilters visions={visions} currentView={view} />

        {/* View Toggle */}
        <div className="flex items-center gap-2">
          <Button
            variant={view === 'list' ? 'default' : 'outline'}
            size="sm"
            asChild
          >
            <Link
              href={`/challenges?view=list${params.visionId ? `&visionId=${params.visionId}` : ''}${params.status ? `&status=${params.status}` : ''}${params.severity ? `&severity=${params.severity}` : ''}${params.search ? `&search=${params.search}` : ''}`}
            >
              <List className="mr-2 h-4 w-4" />
              List
            </Link>
          </Button>
          <Button
            variant={view === 'board' ? 'default' : 'outline'}
            size="sm"
            asChild
          >
            <Link
              href={`/challenges?view=board${params.visionId ? `&visionId=${params.visionId}` : ''}${params.status ? `&status=${params.status}` : ''}${params.severity ? `&severity=${params.severity}` : ''}${params.search ? `&search=${params.search}` : ''}`}
            >
              <LayoutGrid className="mr-2 h-4 w-4" />
              Board
            </Link>
          </Button>
        </div>
      </div>

      {/* Content */}
      <Suspense fallback={<ChallengesLoading />}>
        <ChallengesContent
          visionId={params.visionId}
          status={params.status}
          severity={params.severity}
          search={params.search}
          view={view}
          page={page}
          canEdit={canEdit}
          canDelete={canDelete}
        />
      </Suspense>
    </div>
  );
}
