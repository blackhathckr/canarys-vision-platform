/**
 * Vision Detail API Routes
 *
 * GET /api/visions/[id] - Get vision details with related data
 * PATCH /api/visions/[id] - Update vision
 * DELETE /api/visions/[id] - Delete vision (soft or hard)
 */

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';
import { updateVisionSchema } from '@/lib/validations/vision';

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/visions/[id]
 * Get vision details including milestones, items, and statistics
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

    // Fetch vision with related data
    const vision = await prisma.vision.findUnique({
      where: { id },
      include: {
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            avatar: true,
          },
        },
        items: {
          orderBy: { order: 'asc' },
          select: {
            id: true,
            title: true,
            description: true,
            order: true,
            progress: true,
            createdAt: true,
            _count: {
              select: { activities: true },
            },
          },
        },
        milestones: {
          orderBy: { order: 'asc' },
          select: {
            id: true,
            year: true,
            label: true,
            title: true,
            description: true,
            targetDate: true,
            status: true,
            progress: true,
            order: true,
            _count: {
              select: { activities: true },
            },
          },
        },
        teams: {
          select: {
            id: true,
            name: true,
            description: true,
            color: true,
            _count: {
              select: { members: true },
            },
          },
        },
        _count: {
          select: {
            items: true,
            milestones: true,
            teams: true,
            activities: true,
            reviews: true,
            documents: true,
            galleryItems: true,
            risks: true,
            challenges: true,
          },
        },
      },
    });

    if (!vision) {
      return NextResponse.json({ error: 'Vision not found' }, { status: 404 });
    }

    // Calculate additional statistics
    const activityStats = await prisma.activity.groupBy({
      by: ['status'],
      where: { visionId: id },
      _count: { status: true },
    });

    const stats = {
      totalActivities: vision._count.activities,
      completedActivities: activityStats.find(s => s.status === 'COMPLETED')?._count?.status || 0,
      inProgressActivities: activityStats.find(s => s.status === 'IN_PROGRESS')?._count?.status || 0,
      notStartedActivities: activityStats.find(s => s.status === 'NOT_STARTED')?._count?.status || 0,
    };

    return NextResponse.json({ vision, stats });
  } catch (error) {
    console.error('Error fetching vision:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/visions/[id]
 * Update vision details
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
        { error: 'You do not have permission to update visions' },
        { status: 403 }
      );
    }

    // Check if vision exists
    const existingVision = await prisma.vision.findUnique({
      where: { id },
      include: { milestones: true },
    });

    if (!existingVision) {
      return NextResponse.json({ error: 'Vision not found' }, { status: 404 });
    }

    // Parse and validate request body
    const body = await request.json();
    const validatedData = updateVisionSchema.parse(body);

    // Check if year range is changing and if we need to regenerate milestones
    const yearRangeChanged =
      (validatedData.startYear && validatedData.startYear !== existingVision.startYear) ||
      (validatedData.endYear && validatedData.endYear !== existingVision.endYear);

    // Validate year range if both are provided
    if (validatedData.startYear && validatedData.endYear) {
      if (validatedData.endYear < validatedData.startYear) {
        return NextResponse.json(
          { error: 'End year must be greater than or equal to start year' },
          { status: 400 }
        );
      }
      if (validatedData.endYear - validatedData.startYear > 20) {
        return NextResponse.json(
          { error: 'Vision span cannot exceed 20 years' },
          { status: 400 }
        );
      }
    }

    // Update vision in a transaction
    const vision = await prisma.$transaction(async (tx) => {
      // If year range changed, regenerate milestones
      if (yearRangeChanged) {
        const newStartYear = validatedData.startYear ?? existingVision.startYear;
        const newEndYear = validatedData.endYear ?? existingVision.endYear;

        // Delete existing milestones
        await tx.milestone.deleteMany({
          where: { visionId: id },
        });

        // Create new milestones
        const newMilestones = [];
        let yearIndex = 1;
        for (let year = newStartYear; year <= newEndYear; year++) {
          newMilestones.push({
            visionId: id,
            year,
            label: `Y${yearIndex}`,
            title: `Year ${yearIndex} Milestone`,
            order: yearIndex,
            targetDate: new Date(year, 11, 31),
          });
          yearIndex++;
        }

        await tx.milestone.createMany({
          data: newMilestones,
        });
      }

      // Update vision
      const updatedVision = await tx.vision.update({
        where: { id },
        data: {
          ...(validatedData.title && { title: validatedData.title }),
          ...(validatedData.description !== undefined && {
            description: validatedData.description,
          }),
          ...(validatedData.startYear && { startYear: validatedData.startYear }),
          ...(validatedData.endYear && { endYear: validatedData.endYear }),
          ...(validatedData.status && { status: validatedData.status }),
          ...(validatedData.progress !== undefined && {
            progress: validatedData.progress,
          }),
        },
        include: {
          milestones: {
            orderBy: { order: 'asc' },
          },
          createdBy: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              avatar: true,
            },
          },
        },
      });

      // Create audit log
      await tx.auditLog.create({
        data: {
          userId: session.user.id,
          action: 'UPDATE',
          entityType: 'Vision',
          entityId: id,
          changes: {
            before: {
              title: existingVision.title,
              description: existingVision.description,
              startYear: existingVision.startYear,
              endYear: existingVision.endYear,
              status: existingVision.status,
              progress: existingVision.progress,
            },
            after: validatedData,
          },
        },
      });

      return updatedVision;
    });

    return NextResponse.json({ vision });
  } catch (error) {
    console.error('Error updating vision:', error);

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
 * DELETE /api/visions/[id]
 * Delete a vision (soft delete by default, hard delete with ?hard=true)
 */
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;

    // Authentication check
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Permission check
    if (!hasPermission(session.user, 'visions', 'delete')) {
      return NextResponse.json(
        { error: 'You do not have permission to delete visions' },
        { status: 403 }
      );
    }

    // Check if vision exists
    const existingVision = await prisma.vision.findUnique({
      where: { id },
    });

    if (!existingVision) {
      return NextResponse.json({ error: 'Vision not found' }, { status: 404 });
    }

    // Check for hard delete query parameter
    const { searchParams } = new URL(request.url);
    const hardDelete = searchParams.get('hard') === 'true';

    if (hardDelete) {
      // Hard delete - remove from database (cascade will handle related records)
      await prisma.$transaction(async (tx) => {
        // Create audit log before deletion
        await tx.auditLog.create({
          data: {
            userId: session.user.id,
            action: 'DELETE',
            entityType: 'Vision',
            entityId: id,
            changes: {
              deleted: {
                title: existingVision.title,
                startYear: existingVision.startYear,
                endYear: existingVision.endYear,
              },
            },
          },
        });

        // Delete the vision (cascades to related records)
        await tx.vision.delete({
          where: { id },
        });
      });

      return NextResponse.json({ message: 'Vision permanently deleted' });
    } else {
      // Soft delete - just archive
      const vision = await prisma.$transaction(async (tx) => {
        const archivedVision = await tx.vision.update({
          where: { id },
          data: { status: 'ARCHIVED' },
        });

        await tx.auditLog.create({
          data: {
            userId: session.user.id,
            action: 'UPDATE',
            entityType: 'Vision',
            entityId: id,
            changes: {
              action: 'archived',
              previousStatus: existingVision.status,
            },
          },
        });

        return archivedVision;
      });

      return NextResponse.json({
        message: 'Vision archived',
        vision,
      });
    }
  } catch (error) {
    console.error('Error deleting vision:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
