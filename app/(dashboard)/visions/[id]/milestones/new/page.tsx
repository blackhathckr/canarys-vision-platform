/**
 * New Milestone Page
 *
 * Create a new milestone for a vision.
 */

import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Target } from 'lucide-react';

import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { MilestoneForm } from '@/components/milestone/milestone-form';

interface NewMilestonePageProps {
  params: Promise<{ id: string }>;
}

export default async function NewMilestonePage({ params }: NewMilestonePageProps) {
  const session = await auth();

  if (!session?.user) {
    redirect('/login');
  }

  if (!hasPermission(session.user, 'visions', 'update')) {
    redirect('/visions');
  }

  const { id: visionId } = await params;

  // Fetch vision details
  const vision = await prisma.vision.findUnique({
    where: { id: visionId },
    select: {
      id: true,
      title: true,
      startYear: true,
      endYear: true,
    },
  });

  if (!vision) {
    notFound();
  }

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 lg:p-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href={`/visions/${visionId}/roadmap`}>
            <ArrowLeft className="mr-1 h-4 w-4" />
            Back to Roadmap
          </Link>
        </Button>
      </div>

      {/* Page Title */}
      <div className="flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
          <Target className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Add Milestone</h1>
          <p className="text-muted-foreground">
            Create a new milestone for &ldquo;{vision.title}&rdquo;
          </p>
        </div>
      </div>

      {/* Form */}
      <Card>
        <CardHeader>
          <CardTitle>Milestone Details</CardTitle>
          <CardDescription>
            Define the milestone for your vision roadmap. Milestones help track major
            achievements and progress over time.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <MilestoneForm
            visionId={visionId}
            visionYears={{
              startYear: vision.startYear,
              endYear: vision.endYear,
            }}
            mode="create"
          />
        </CardContent>
      </Card>
    </div>
  );
}
