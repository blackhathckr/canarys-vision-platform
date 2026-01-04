/**
 * Milestone Detail API Routes
 *
 * GET /api/milestones/[id] - Get milestone details
 * PATCH /api/milestones/[id] - Update milestone
 */

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';
import { updateMilestoneSchema } from '@/lib/validations/vision';

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/milestones/[id]
 * Get milestone details with activities
 */
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;

    // Authentication check
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Permission check
    if (!hasPermission(session.user, 'visions', 'read')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Fetch milestone with related data
    const milestone = await prisma.milestone.findUnique({
      where: { id },
      include: {
        vision: {
          select: {
            id: true,
            title: true,
          },
        },
        activities: {
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            title: true,
            description: true,
            status: true,
            priority: true,
            progress: true,
            startDate: true,
            endDate: true,
            assignedTo: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                avatar: true,
              },
            },
          },
        },
        reviews: {
          select: {
            id: true,
            title: true,
            reviewDate: true,
            status: true,
          },
        },
        _count: {
          select: {
            activities: true,
            reviews: true,
          },
        },
      },
    });

    if (!milestone) {
      return NextResponse.json(
        { error: 'Milestone not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ milestone });
  } catch (error) {
    console.error('Error fetching milestone:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/milestones/[id]
 * Update milestone
 */
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;

    // Authentication check
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Permission check
    if (!hasPermission(session.user, 'visions', 'update')) {
      return NextResponse.json(
        { error: 'You do not have permission to update milestones' },
        { status: 403 }
      );
    }

    // Check if milestone exists
    const existingMilestone = await prisma.milestone.findUnique({
      where: { id },
      include: { vision: true },
    });

    if (!existingMilestone) {
      return NextResponse.json(
        { error: 'Milestone not found' },
        { status: 404 }
      );
    }

    // Parse and validate request body
    const body = await request.json();
    const validatedData = updateMilestoneSchema.parse(body);

    // Update milestone in a transaction
    const milestone = await prisma.$transaction(async (tx) => {
      const updatedMilestone = await tx.milestone.update({
        where: { id },
        data: {
          ...(validatedData.title && { title: validatedData.title }),
          ...(validatedData.description !== undefined && {
            description: validatedData.description,
          }),
          ...(validatedData.targetDate !== undefined && {
            targetDate: validatedData.targetDate
              ? new Date(validatedData.targetDate)
              : null,
          }),
          ...(validatedData.status && { status: validatedData.status }),
          ...(validatedData.progress !== undefined && {
            progress: validatedData.progress,
          }),
        },
      });

      // Create audit log
      await tx.auditLog.create({
        data: {
          userId: session.user.id,
          action: 'UPDATE',
          entityType: 'Milestone',
          entityId: id,
          changes: {
            before: {
              title: existingMilestone.title,
              status: existingMilestone.status,
              progress: existingMilestone.progress,
            },
            after: validatedData,
          },
        },
      });

      // Recalculate vision progress based on milestones
      const allMilestones = await tx.milestone.findMany({
        where: { visionId: existingMilestone.visionId },
        select: { progress: true },
      });

      const avgProgress =
        allMilestones.reduce((sum, m) => sum + m.progress, 0) /
        allMilestones.length;

      await tx.vision.update({
        where: { id: existingMilestone.visionId },
        data: { progress: avgProgress },
      });

      return updatedMilestone;
    });

    return NextResponse.json({ milestone });
  } catch (error) {
    console.error('Error updating milestone:', error);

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
