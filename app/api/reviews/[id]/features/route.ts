/**
 * Review Features API Routes
 *
 * GET /api/reviews/[id]/features - List features for a review
 * POST /api/reviews/[id]/features - Add a feature to a review
 */

import { NextRequest, NextResponse } from 'next/server';

import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';
import {
  createReviewFeatureSchema,
  updateReviewFeatureSchema,
  reorderFeaturesSchema,
} from '@/lib/validations/review';

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/reviews/[id]/features
 * List all features for a review
 */
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id: reviewId } = await params;

    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!hasPermission(session.user, 'reviews', 'read')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Verify review exists
    const review = await prisma.review.findUnique({
      where: { id: reviewId },
      select: { id: true },
    });

    if (!review) {
      return NextResponse.json({ error: 'Review not found' }, { status: 404 });
    }

    // Fetch features
    const features = await prisma.reviewFeature.findMany({
      where: { reviewId },
      orderBy: { order: 'asc' },
    });

    return NextResponse.json({ features });
  } catch (error) {
    console.error('Error fetching features:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/reviews/[id]/features
 * Add a feature to a review
 */
export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const { id: reviewId } = await params;

    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!hasPermission(session.user, 'reviews', 'update')) {
      return NextResponse.json(
        { error: 'You do not have permission to add features' },
        { status: 403 }
      );
    }

    // Verify review exists
    const review = await prisma.review.findUnique({
      where: { id: reviewId },
      select: { id: true, status: true },
    });

    if (!review) {
      return NextResponse.json({ error: 'Review not found' }, { status: 404 });
    }

    // Prevent modifying published reviews
    if (review.status === 'PUBLISHED') {
      return NextResponse.json(
        { error: 'Cannot modify published reviews' },
        { status: 400 }
      );
    }

    // Parse and validate request body
    const body = await request.json();
    const validatedData = createReviewFeatureSchema.parse({
      ...body,
      reviewId,
    });

    // Get next order
    const maxOrder = await prisma.reviewFeature.aggregate({
      where: { reviewId },
      _max: { order: true },
    });

    const nextOrder = validatedData.order ?? (maxOrder._max.order || 0) + 1;

    // Create feature
    const feature = await prisma.reviewFeature.create({
      data: {
        reviewId,
        title: validatedData.title,
        description: validatedData.description || null,
        status: validatedData.status || 'PLANNED',
        order: nextOrder,
      },
    });

    return NextResponse.json({ feature }, { status: 201 });
  } catch (error) {
    console.error('Error creating feature:', error);

    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Validation failed', details: error },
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
 * PATCH /api/reviews/[id]/features
 * Update or reorder features
 */
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const { id: reviewId } = await params;

    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!hasPermission(session.user, 'reviews', 'update')) {
      return NextResponse.json(
        { error: 'You do not have permission to update features' },
        { status: 403 }
      );
    }

    // Verify review exists
    const review = await prisma.review.findUnique({
      where: { id: reviewId },
      select: { id: true, status: true },
    });

    if (!review) {
      return NextResponse.json({ error: 'Review not found' }, { status: 404 });
    }

    // Prevent modifying published reviews
    if (review.status === 'PUBLISHED') {
      return NextResponse.json(
        { error: 'Cannot modify published reviews' },
        { status: 400 }
      );
    }

    const body = await request.json();

    // Check if it's a reorder operation
    if (body.features && Array.isArray(body.features)) {
      const validatedData = reorderFeaturesSchema.parse(body);

      // Update order in transaction
      await prisma.$transaction(
        validatedData.features.map((feature) =>
          prisma.reviewFeature.update({
            where: { id: feature.id },
            data: { order: feature.order },
          })
        )
      );

      // Fetch updated features
      const features = await prisma.reviewFeature.findMany({
        where: { reviewId },
        orderBy: { order: 'asc' },
      });

      return NextResponse.json({ features });
    }

    // Single feature update
    const { featureId, ...updateData } = body;

    if (!featureId) {
      return NextResponse.json(
        { error: 'Feature ID is required' },
        { status: 400 }
      );
    }

    const validatedData = updateReviewFeatureSchema.parse(updateData);

    const feature = await prisma.reviewFeature.update({
      where: { id: featureId },
      data: validatedData,
    });

    return NextResponse.json({ feature });
  } catch (error) {
    console.error('Error updating features:', error);

    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Validation failed', details: error },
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
 * DELETE /api/reviews/[id]/features
 * Delete a feature from a review
 */
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const { id: reviewId } = await params;

    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!hasPermission(session.user, 'reviews', 'update')) {
      return NextResponse.json(
        { error: 'You do not have permission to delete features' },
        { status: 403 }
      );
    }

    // Get feature ID from query params
    const { searchParams } = new URL(request.url);
    const featureId = searchParams.get('featureId');

    if (!featureId) {
      return NextResponse.json(
        { error: 'Feature ID is required' },
        { status: 400 }
      );
    }

    // Verify review exists and get status
    const review = await prisma.review.findUnique({
      where: { id: reviewId },
      select: { id: true, status: true },
    });

    if (!review) {
      return NextResponse.json({ error: 'Review not found' }, { status: 404 });
    }

    // Prevent modifying published reviews
    if (review.status === 'PUBLISHED') {
      return NextResponse.json(
        { error: 'Cannot modify published reviews' },
        { status: 400 }
      );
    }

    // Verify feature exists and belongs to review
    const feature = await prisma.reviewFeature.findUnique({
      where: { id: featureId },
      select: { id: true, reviewId: true },
    });

    if (!feature) {
      return NextResponse.json({ error: 'Feature not found' }, { status: 404 });
    }

    if (feature.reviewId !== reviewId) {
      return NextResponse.json(
        { error: 'Feature does not belong to this review' },
        { status: 400 }
      );
    }

    // Delete feature
    await prisma.reviewFeature.delete({
      where: { id: featureId },
    });

    return NextResponse.json({ message: 'Feature deleted successfully' });
  } catch (error) {
    console.error('Error deleting feature:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
