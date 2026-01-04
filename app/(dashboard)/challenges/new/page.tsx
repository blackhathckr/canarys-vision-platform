/**
 * New Challenge Page
 *
 * Create a new challenge.
 */

import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, AlertTriangle } from 'lucide-react';

import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChallengeForm } from '@/components/challenge/challenge-form';

interface NewChallengePageProps {
  searchParams: Promise<{
    visionId?: string;
    reviewId?: string;
  }>;
}

export default async function NewChallengePage({
  searchParams,
}: NewChallengePageProps) {
  const session = await auth();

  if (!session?.user) {
    redirect('/login');
  }

  if (!hasPermission(session.user, 'challenges', 'create')) {
    redirect('/challenges');
  }

  const params = await searchParams;

  // Fetch visions for selection
  const visions = await prisma.vision.findMany({
    where: { status: { not: 'ARCHIVED' } },
    select: { id: true, title: true },
    orderBy: { title: 'asc' },
  });

  // Fetch reviews for selection
  const reviews = await prisma.review.findMany({
    where: params.visionId ? { visionId: params.visionId } : undefined,
    select: { id: true, title: true, period: true },
    orderBy: { reviewDate: 'desc' },
    take: 50,
  });

  // Fetch users for assignment
  const users = await prisma.user.findMany({
    where: { isActive: true },
    select: { id: true, firstName: true, lastName: true },
    orderBy: { firstName: 'asc' },
  });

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

      {/* Page Title */}
      <div className="flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-orange-100">
          <AlertTriangle className="h-6 w-6 text-orange-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Report Challenge</h1>
          <p className="text-muted-foreground">
            Document a new challenge or issue that needs attention.
          </p>
        </div>
      </div>

      {/* Form */}
      <Card>
        <CardHeader>
          <CardTitle>Challenge Details</CardTitle>
          <CardDescription>
            Provide details about the challenge, its severity, and potential impact.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ChallengeForm
            visions={visions}
            reviews={reviews}
            users={users}
            mode="create"
            defaultVisionId={params.visionId}
            defaultReviewId={params.reviewId}
          />
        </CardContent>
      </Card>
    </div>
  );
}
