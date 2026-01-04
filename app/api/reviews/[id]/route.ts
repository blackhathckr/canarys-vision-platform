/**
 * Review Detail API Routes
 *
 * GET /api/reviews/[id] - Get review details
 * PATCH /api/reviews/[id] - Update review
 * DELETE /api/reviews/[id] - Delete review
 */

import { NextRequest, NextResponse } from 'next/server';

import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';
import { updateReviewSchema } from '@/lib/validations/review';

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/reviews/[id]
 * Get review details with all related data
 */
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;

    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!hasPermission(session.user, 'reviews', 'read')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const review = await prisma.review.findUnique({
      where: { id },
      include: {
        vision: {
          select: {
            id: true,
            title: true,
            status: true,
            progress: true,
          },
        },
        milestone: {
          select: {
            id: true,
            title: true,
            label: true,
            year: true,
            status: true,
            progress: true,
          },
        },
        team: {
          select: {
            id: true,
            name: true,
            color: true,
            _count: {
              select: { members: true },
            },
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
            createdAt: true,
          },
        },
        challenges: {
          select: {
            id: true,
            title: true,
            description: true,
            severity: true,
            status: true,
          },
        },
        fishboneDiagrams: {
          select: {
            id: true,
            title: true,
            problem: true,
            _count: {
              select: { categories: true },
            },
          },
        },
        documents: {
          select: {
            id: true,
            title: true,
            fileName: true,
            fileType: true,
            fileSize: true,
            createdAt: true,
          },
        },
        _count: {
          select: {
            features: true,
            challenges: true,
            documents: true,
            fishboneDiagrams: true,
          },
        },
      },
    });

    if (!review) {
      return NextResponse.json({ error: 'Review not found' }, { status: 404 });
    }

    return NextResponse.json({ review });
  } catch (error) {
    console.error('Error fetching review:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/reviews/[id]
 * Update review
 */
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;

    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!hasPermission(session.user, 'reviews', 'update')) {
      return NextResponse.json(
        { error: 'You do not have permission to update reviews' },
        { status: 403 }
      );
    }

    // Check if review exists
    const existingReview = await prisma.review.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        status: true,
        visionId: true,
      },
    });

    if (!existingReview) {
      return NextResponse.json({ error: 'Review not found' }, { status: 404 });
    }

    // Parse and validate request body
    const body = await request.json();
    const validatedData = updateReviewSchema.parse(body);

    // Verify milestone exists if changing
    if (validatedData.milestoneId) {
      const milestone = await prisma.milestone.findUnique({
        where: { id: validatedData.milestoneId },
        select: { id: true, visionId: true },
      });

      if (!milestone) {
        return NextResponse.json(
          { error: 'Milestone not found' },
          { status: 404 }
        );
      }

      if (milestone.visionId !== existingReview.visionId) {
        return NextResponse.json(
          { error: 'Milestone does not belong to the review vision' },
          { status: 400 }
        );
      }
    }

    // Verify team exists if changing
    if (validatedData.teamId) {
      const team = await prisma.team.findUnique({
        where: { id: validatedData.teamId },
        select: { id: true },
      });

      if (!team) {
        return NextResponse.json({ error: 'Team not found' }, { status: 404 });
      }
    }

    // Update review
    const review = await prisma.$transaction(async (tx) => {
      const updatedReview = await tx.review.update({
        where: { id },
        data: {
          ...(validatedData.title && { title: validatedData.title }),
          ...(validatedData.reviewDate && {
            reviewDate: new Date(validatedData.reviewDate),
          }),
          ...(validatedData.period && { period: validatedData.period }),
          ...(validatedData.summary !== undefined && {
            summary: validatedData.summary,
          }),
          ...(validatedData.status && { status: validatedData.status }),
          ...(validatedData.versionControl !== undefined && {
            versionControl: validatedData.versionControl,
          }),
          ...(validatedData.accomplishments !== undefined && {
            accomplishments: validatedData.accomplishments,
          }),
          ...(validatedData.milestoneId !== undefined && {
            milestoneId: validatedData.milestoneId,
          }),
          ...(validatedData.teamId !== undefined && {
            teamId: validatedData.teamId,
          }),
        },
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

      // Create audit log
      await tx.auditLog.create({
        data: {
          userId: session.user.id,
          action: 'UPDATE',
          entityType: 'Review',
          entityId: id,
          changes: {
            before: {
              title: existingReview.title,
              status: existingReview.status,
            },
            after: validatedData,
          },
        },
      });

      // Create notification if status changed to PUBLISHED
      if (
        validatedData.status === 'PUBLISHED' &&
        existingReview.status !== 'PUBLISHED'
      ) {
        // Get vision creator
        const vision = await tx.vision.findUnique({
          where: { id: existingReview.visionId },
          select: { createdById: true, title: true },
        });

        if (vision && vision.createdById !== session.user.id) {
          await tx.notification.create({
            data: {
              userId: vision.createdById,
              type: 'REVIEW_DUE',
              title: 'Review Published',
              message: `A review "${updatedReview.title}" for "${vision.title}" has been published.`,
              actionUrl: `/reviews/${updatedReview.id}`,
            },
          });
        }
      }

      return updatedReview;
    });

    return NextResponse.json({ review });
  } catch (error) {
    console.error('Error updating review:', error);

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
 * DELETE /api/reviews/[id]
 * Delete review
 */
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;

    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!hasPermission(session.user, 'reviews', 'delete')) {
      return NextResponse.json(
        { error: 'You do not have permission to delete reviews' },
        { status: 403 }
      );
    }

    // Check if review exists
    const existingReview = await prisma.review.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        status: true,
      },
    });

    if (!existingReview) {
      return NextResponse.json({ error: 'Review not found' }, { status: 404 });
    }

    // Prevent deleting published reviews
    if (existingReview.status === 'PUBLISHED') {
      return NextResponse.json(
        { error: 'Published reviews cannot be deleted' },
        { status: 400 }
      );
    }

    // Delete review (cascade will handle related data)
    await prisma.$transaction(async (tx) => {
      await tx.review.delete({
        where: { id },
      });

      // Create audit log
      await tx.auditLog.create({
        data: {
          userId: session.user.id,
          action: 'DELETE',
          entityType: 'Review',
          entityId: id,
          changes: {
            deleted: {
              title: existingReview.title,
              status: existingReview.status,
            },
          },
        },
      });
    });

    return NextResponse.json({ message: 'Review deleted successfully' });
  } catch (error) {
    console.error('Error deleting review:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
