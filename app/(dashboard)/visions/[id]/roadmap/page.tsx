/**
 * Vision Roadmap Page
 *
 * Displays the interactive roadmap for a vision with milestones and activities.
 */

import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { Suspense } from 'react';
import { ArrowLeft, Loader2, Map, Edit } from 'lucide-react';

import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';
import { Button } from '@/components/ui/button';
import { RoadmapContainer } from '@/components/roadmap/roadmap-container';

interface RoadmapPageProps {
  params: Promise<{ id: string }>;
}

async function RoadmapContent({ visionId }: { visionId: string }) {
  const session = await auth();

  if (!session?.user) {
    redirect('/login');
  }

  // Verify vision exists
  const vision = await prisma.vision.findUnique({
    where: { id: visionId },
    select: {
      id: true,
      title: true,
      description: true,
      startYear: true,
      endYear: true,
      status: true,
      progress: true,
    },
  });

  if (!vision) {
    notFound();
  }

  const canEdit = hasPermission(session.user, 'visions', 'update');

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 lg:p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" asChild>
            <Link href={`/visions/${visionId}`}>
              <ArrowLeft className="mr-1 h-4 w-4" />
              Back to Vision
            </Link>
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Map className="h-5 w-5" />
            <span className="font-medium">Roadmap</span>
          </div>
          {canEdit && (
            <Button variant="outline" size="sm" asChild>
              <Link href={`/visions/${visionId}/milestones/new`}>
                Add Milestone
              </Link>
            </Button>
          )}
        </div>
      </div>

      {/* Vision Title */}
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight">{vision.title}</h1>
        <p className="text-muted-foreground">
          {vision.startYear} - {vision.endYear} • {vision.endYear - vision.startYear + 1} year roadmap
        </p>
      </div>

      {/* Roadmap Visualization */}
      <RoadmapContainer visionId={visionId} canEdit={canEdit} />
    </div>
  );
}

function RoadmapLoading() {
  return (
    <div className="flex flex-1 items-center justify-center p-8">
      <div className="flex flex-col items-center gap-2">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        <p className="text-sm text-muted-foreground">Loading roadmap...</p>
      </div>
    </div>
  );
}

export default async function RoadmapPage({ params }: RoadmapPageProps) {
  const { id } = await params;

  return (
    <Suspense fallback={<RoadmapLoading />}>
      <RoadmapContent visionId={id} />
    </Suspense>
  );
}
