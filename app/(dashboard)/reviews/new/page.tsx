/**
 * New Review Page
 *
 * Create a new review.
 */

import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, FileText } from 'lucide-react';

import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ReviewForm } from '@/components/review/review-form';

interface NewReviewPageProps {
  searchParams: Promise<{ visionId?: string }>;
}

export default async function NewReviewPage({ searchParams }: NewReviewPageProps) {
  const session = await auth();

  if (!session?.user) {
    redirect('/login');
  }

  if (!hasPermission(session.user, 'reviews', 'create')) {
    redirect('/reviews');
  }

  const params = await searchParams;

  // Fetch visions for selection
  const visions = await prisma.vision.findMany({
    where: { status: { not: 'ARCHIVED' } },
    select: { id: true, title: true },
    orderBy: { title: 'asc' },
  });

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

      {/* Page Title */}
      <div className="flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
          <FileText className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Create Review</h1>
          <p className="text-muted-foreground">
            Document progress and achievements for a vision.
          </p>
        </div>
      </div>

      {/* Form */}
      <Card>
        <CardHeader>
          <CardTitle>Review Details</CardTitle>
          <CardDescription>
            Create a periodic review to track vision progress, document accomplishments,
            and identify challenges.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ReviewForm
            visions={visions}
            mode="create"
            defaultVisionId={params.visionId}
          />
        </CardContent>
      </Card>
    </div>
  );
}
