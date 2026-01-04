/**
 * Edit Review Page
 *
 * Edit an existing review.
 */

import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, FileText } from 'lucide-react';

import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ReviewForm } from '@/components/review/review-form';

interface EditReviewPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditReviewPage({ params }: EditReviewPageProps) {
  const session = await auth();

  if (!session?.user) {
    redirect('/login');
  }

  if (!hasPermission(session.user, 'reviews', 'update')) {
    redirect('/reviews');
  }

  const { id } = await params;

  // Fetch review
  const review = await prisma.review.findUnique({
    where: { id },
    include: {
      vision: {
        select: { id: true, title: true },
      },
      milestone: {
        select: { id: true, title: true },
      },
      team: {
        select: { id: true, name: true },
      },
    },
  });

  if (!review) {
    notFound();
  }

  // Cannot edit published reviews
  if (review.status === 'PUBLISHED') {
    redirect(`/reviews/${id}`);
  }

  // Fetch visions for selection
  const visions = await prisma.vision.findMany({
    where: { status: { not: 'ARCHIVED' } },
    select: { id: true, title: true },
    orderBy: { title: 'asc' },
  });

  // Fetch milestones for the review's vision
  const milestones = await prisma.milestone.findMany({
    where: { visionId: review.visionId },
    select: { id: true, title: true, label: true },
    orderBy: { order: 'asc' },
  });

  // Fetch teams
  const teams = await prisma.team.findMany({
    where: { isActive: true },
    select: { id: true, name: true },
    orderBy: { name: 'asc' },
  });

  // Serialize review for form
  const serializedReview = {
    ...review,
    reviewDate: review.reviewDate.toISOString(),
    createdAt: review.createdAt.toISOString(),
    updatedAt: review.updatedAt.toISOString(),
  };

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 lg:p-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href={`/reviews/${id}`}>
            <ArrowLeft className="mr-1 h-4 w-4" />
            Back to Review
          </Link>
        </Button>
      </div>

      {/* Page Title */}
      <div className="flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
          <FileText className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Edit Review</h1>
          <p className="text-muted-foreground">
            Update review details for {review.vision.title}.
          </p>
        </div>
      </div>

      {/* Form */}
      <Card>
        <CardHeader>
          <CardTitle>Review Details</CardTitle>
          <CardDescription>
            Update the review information, summary, and accomplishments.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ReviewForm
            visions={visions}
            milestones={milestones}
            teams={teams}
            mode="edit"
            review={serializedReview}
          />
        </CardContent>
      </Card>
    </div>
  );
}
