/**
 * Review Comparison Page
 *
 * Compare two reviews side by side.
 */

import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, GitCompare } from 'lucide-react';

import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ReviewComparison } from '@/components/review/review-comparison';

interface ComparePageProps {
  searchParams: Promise<{
    visionId?: string;
    review1?: string;
    review2?: string;
  }>;
}

export default async function ComparePage({ searchParams }: ComparePageProps) {
  const session = await auth();

  if (!session?.user) {
    redirect('/login');
  }

  const params = await searchParams;

  // Fetch visions for selection
  const visions = await prisma.vision.findMany({
    where: { status: { not: 'ARCHIVED' } },
    select: {
      id: true,
      title: true,
      _count: {
        select: { reviews: true },
      },
    },
    orderBy: { title: 'asc' },
  });

  // If vision is selected, fetch its reviews
  let reviews: Array<{
    id: string;
    title: string;
    period: string;
    reviewDate: string;
  }> = [];

  if (params.visionId) {
    const visionReviews = await prisma.review.findMany({
      where: { visionId: params.visionId },
      select: {
        id: true,
        title: true,
        period: true,
        reviewDate: true,
      },
      orderBy: { reviewDate: 'desc' },
    });

    reviews = visionReviews.map((r) => ({
      ...r,
      reviewDate: r.reviewDate.toISOString(),
    }));
  }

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
          <GitCompare className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Compare Reviews</h1>
          <p className="text-muted-foreground">
            Compare progress between two review periods.
          </p>
        </div>
      </div>

      {/* Vision Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Select Vision</CardTitle>
          <CardDescription>
            Choose a vision to compare its reviews over time.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="flex items-end gap-4">
            <div className="flex-1">
              <label className="text-sm font-medium mb-2 block">Vision</label>
              <select
                name="visionId"
                defaultValue={params.visionId || ''}
                className="w-full rounded-md border px-3 py-2 text-sm"
              >
                <option value="">Select a vision</option>
                {visions.map((vision) => (
                  <option key={vision.id} value={vision.id}>
                    {vision.title} ({vision._count.reviews} reviews)
                  </option>
                ))}
              </select>
            </div>
            <Button type="submit" variant="secondary">
              Load Reviews
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Comparison */}
      {params.visionId && (
        <Card>
          <CardHeader>
            <CardTitle>Review Comparison</CardTitle>
            <CardDescription>
              Select two reviews to see what changed between them.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {reviews.length < 2 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <GitCompare className="h-12 w-12 text-muted-foreground/50" />
                <h3 className="mt-4 text-lg font-semibold">Not enough reviews</h3>
                <p className="mt-2 text-sm text-muted-foreground max-w-sm">
                  At least two reviews are needed for comparison.
                  Create more reviews to enable this feature.
                </p>
                <Button asChild className="mt-4">
                  <Link href={`/reviews/new?visionId=${params.visionId}`}>
                    Create Review
                  </Link>
                </Button>
              </div>
            ) : (
              <ReviewComparison
                visionId={params.visionId}
                reviews={reviews}
                initialReview1Id={params.review1}
                initialReview2Id={params.review2}
              />
            )}
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {!params.visionId && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <GitCompare className="h-12 w-12 text-muted-foreground/50" />
            <h3 className="mt-4 text-lg font-semibold">Select a Vision</h3>
            <p className="mt-2 text-sm text-muted-foreground max-w-sm">
              Choose a vision above to compare its review history and track
              progress over time.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
