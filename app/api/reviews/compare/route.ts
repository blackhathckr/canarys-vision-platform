/**
 * Review Comparison API
 *
 * GET /api/reviews/compare - Compare two reviews
 */

import { NextRequest, NextResponse } from 'next/server';

import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';
import { reviewComparisonSchema } from '@/lib/validations/review';

/**
 * GET /api/reviews/compare
 * Compare two reviews side by side
 */
export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!hasPermission(session.user, 'reviews', 'read')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Parse query parameters
    const { searchParams } = new URL(request.url);
    const query = reviewComparisonSchema.parse({
      reviewId1: searchParams.get('reviewId1'),
      reviewId2: searchParams.get('reviewId2'),
    });

    // Fetch both reviews with their data
    const [review1, review2] = await Promise.all([
      prisma.review.findUnique({
        where: { id: query.reviewId1 },
        include: {
          vision: {
            select: {
              id: true,
              title: true,
            },
          },
          milestone: {
            select: {
              id: true,
              title: true,
              label: true,
            },
          },
          team: {
            select: {
              id: true,
              name: true,
            },
          },
          features: {
            orderBy: { order: 'asc' },
            select: {
              id: true,
              title: true,
              description: true,
              status: true,
              order: true,
            },
          },
          challenges: {
            select: {
              id: true,
              title: true,
              severity: true,
              status: true,
            },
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
      prisma.review.findUnique({
        where: { id: query.reviewId2 },
        include: {
          vision: {
            select: {
              id: true,
              title: true,
            },
          },
          milestone: {
            select: {
              id: true,
              title: true,
              label: true,
            },
          },
          team: {
            select: {
              id: true,
              name: true,
            },
          },
          features: {
            orderBy: { order: 'asc' },
            select: {
              id: true,
              title: true,
              description: true,
              status: true,
              order: true,
            },
          },
          challenges: {
            select: {
              id: true,
              title: true,
              severity: true,
              status: true,
            },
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
    ]);

    if (!review1) {
      return NextResponse.json(
        { error: 'First review not found' },
        { status: 404 }
      );
    }

    if (!review2) {
      return NextResponse.json(
        { error: 'Second review not found' },
        { status: 404 }
      );
    }

    // Verify both reviews are from the same vision
    if (review1.visionId !== review2.visionId) {
      return NextResponse.json(
        { error: 'Reviews must be from the same vision to compare' },
        { status: 400 }
      );
    }

    // Calculate comparison metrics
    const comparison = {
      review1,
      review2,
      metrics: {
        periodDifference: calculatePeriodDifference(
          review1.reviewDate,
          review2.reviewDate
        ),
        featureChanges: calculateFeatureChanges(
          review1.features,
          review2.features
        ),
        challengeChanges: calculateChallengeChanges(
          review1.challenges,
          review2.challenges
        ),
      },
    };

    return NextResponse.json(comparison);
  } catch (error) {
    console.error('Error comparing reviews:', error);

    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Invalid query parameters', details: error },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * Calculate the period difference between two review dates
 */
function calculatePeriodDifference(date1: Date, date2: Date): number {
  const diffTime = Math.abs(date2.getTime() - date1.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
}

/**
 * Calculate feature changes between two reviews
 */
function calculateFeatureChanges(
  features1: Array<{ id: string; title: string; status: string }>,
  features2: Array<{ id: string; title: string; status: string }>
) {
  const titles1 = new Set(features1.map((f) => f.title.toLowerCase()));
  const titles2 = new Set(features2.map((f) => f.title.toLowerCase()));

  const newFeatures = features2.filter(
    (f) => !titles1.has(f.title.toLowerCase())
  );
  const removedFeatures = features1.filter(
    (f) => !titles2.has(f.title.toLowerCase())
  );

  // Features that exist in both but may have status changes
  const commonFeatures = features2.filter((f) =>
    titles1.has(f.title.toLowerCase())
  );

  const statusChanges = commonFeatures.filter((f2) => {
    const f1 = features1.find(
      (f) => f.title.toLowerCase() === f2.title.toLowerCase()
    );
    return f1 && f1.status !== f2.status;
  });

  return {
    newCount: newFeatures.length,
    removedCount: removedFeatures.length,
    statusChangedCount: statusChanges.length,
    newFeatures: newFeatures.map((f) => f.title),
    removedFeatures: removedFeatures.map((f) => f.title),
    statusChanges: statusChanges.map((f) => ({
      title: f.title,
      newStatus: f.status,
      oldStatus:
        features1.find((f1) => f1.title.toLowerCase() === f.title.toLowerCase())
          ?.status || 'UNKNOWN',
    })),
  };
}

/**
 * Calculate challenge changes between two reviews
 */
function calculateChallengeChanges(
  challenges1: Array<{
    id: string;
    title: string;
    severity: string;
    status: string;
  }>,
  challenges2: Array<{
    id: string;
    title: string;
    severity: string;
    status: string;
  }>
) {
  const titles1 = new Set(challenges1.map((c) => c.title.toLowerCase()));
  const titles2 = new Set(challenges2.map((c) => c.title.toLowerCase()));

  const newChallenges = challenges2.filter(
    (c) => !titles1.has(c.title.toLowerCase())
  );
  const resolvedChallenges = challenges1.filter((c) => {
    const c2 = challenges2.find(
      (ch) => ch.title.toLowerCase() === c.title.toLowerCase()
    );
    return c2 && c.status !== 'RESOLVED' && c2.status === 'RESOLVED';
  });

  return {
    newCount: newChallenges.length,
    resolvedCount: resolvedChallenges.length,
    newChallenges: newChallenges.map((c) => ({
      title: c.title,
      severity: c.severity,
    })),
    resolvedChallenges: resolvedChallenges.map((c) => c.title),
  };
}
