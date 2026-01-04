/**
 * Vision Milestones API
 *
 * GET /api/visions/[id]/milestones - List milestones for a vision
 * POST /api/visions/[id]/milestones - Create a new milestone
 */

import { NextRequest, NextResponse } from 'next/server';

import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';
import { createMilestoneSchema } from '@/lib/validations/vision';

interface RouteContext {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/visions/[id]/milestones
 * List all milestones for a vision
 */
export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!hasPermission(session.user, 'visions', 'read')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { id: visionId } = await context.params;

    // Verify vision exists
    const vision = await prisma.vision.findUnique({
      where: { id: visionId },
      select: { id: true },
    });

    if (!vision) {
      return NextResponse.json({ error: 'Vision not found' }, { status: 404 });
    }

    // Fetch milestones
    const milestones = await prisma.milestone.findMany({
      where: { visionId },
      orderBy: [{ year: 'asc' }, { order: 'asc' }],
      include: {
        _count: {
          select: {
            activities: true,
            reviews: true,
          },
        },
        activities: {
          take: 5,
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            title: true,
            status: true,
            priority: true,
            progress: true,
          },
        },
      },
    });

    return NextResponse.json({ milestones });
  } catch (error) {
    console.error('Error fetching milestones:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/visions/[id]/milestones
 * Create a new milestone
 */
export async function POST(request: NextRequest, context: RouteContext) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!hasPermission(session.user, 'visions', 'update')) {
      return NextResponse.json(
        { error: 'You do not have permission to create milestones' },
        { status: 403 }
      );
    }

    const { id: visionId } = await context.params;

    // Verify vision exists
    const vision = await prisma.vision.findUnique({
      where: { id: visionId },
      select: {
        id: true,
        startYear: true,
        endYear: true,
      },
    });

    if (!vision) {
      return NextResponse.json({ error: 'Vision not found' }, { status: 404 });
    }

    // Parse and validate request body
    const body = await request.json();
    const validatedData = createMilestoneSchema.parse(body);

    // Validate year is within vision range
    if (validatedData.year < vision.startYear || validatedData.year > vision.endYear) {
      return NextResponse.json(
        {
          error: `Year must be between ${vision.startYear} and ${vision.endYear}`,
        },
        { status: 400 }
      );
    }

    // Get the next order for this year
    const maxOrder = await prisma.milestone.aggregate({
      where: { visionId, year: validatedData.year },
      _max: { order: true },
    });

    const nextOrder = (maxOrder._max.order || 0) + 1;

    // Create milestone
    const milestone = await prisma.$transaction(async (tx) => {
      const newMilestone = await tx.milestone.create({
        data: {
          visionId,
          year: validatedData.year,
          label: validatedData.label,
          title: validatedData.title,
          description: validatedData.description || null,
          targetDate: validatedData.targetDate
            ? new Date(validatedData.targetDate)
            : null,
          status: validatedData.status || 'NOT_STARTED',
          progress: validatedData.progress || 0,
          order: nextOrder,
        },
      });

      // Create audit log
      await tx.auditLog.create({
        data: {
          userId: session.user.id,
          action: 'CREATE',
          entityType: 'Milestone',
          entityId: newMilestone.id,
          changes: {
            created: {
              title: newMilestone.title,
              year: newMilestone.year,
              status: newMilestone.status,
            },
          },
        },
      });

      return newMilestone;
    });

    return NextResponse.json({ milestone }, { status: 201 });
  } catch (error) {
    console.error('Error creating milestone:', error);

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
