/**
 * Activities API
 *
 * GET /api/activities - List activities with filtering
 * POST /api/activities - Create a new activity
 */

import { NextRequest, NextResponse } from 'next/server';

import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';
import {
  createActivitySchema,
  activityFilterSchema,
} from '@/lib/validations/activity';

/**
 * GET /api/activities
 * Returns a paginated list of activities with optional filters.
 */
export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!hasPermission(session.user, 'activities', 'read')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const params = Object.fromEntries(searchParams.entries());

    // Parse and validate filter parameters
    const filters = activityFilterSchema.parse(params);

    // Build where clause
    const where: Record<string, unknown> = {};

    if (filters.visionId) {
      where.visionId = filters.visionId;
    }

    if (filters.milestoneId) {
      where.milestoneId = filters.milestoneId;
    }

    if (filters.teamId) {
      where.teamId = filters.teamId;
    }

    if (filters.assignedToId) {
      where.assignedToId = filters.assignedToId;
    }

    if (filters.status) {
      where.status = filters.status;
    }

    if (filters.priority) {
      where.priority = filters.priority;
    }

    if (filters.search) {
      where.OR = [
        { title: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    if (filters.parentId) {
      where.parentId = filters.parentId;
    }

    if (filters.isSubActivity !== undefined) {
      where.parentId = filters.isSubActivity ? { not: null } : null;
    }

    // Get total count
    const total = await prisma.activity.count({ where });

    // Get activities with pagination
    const activities = await prisma.activity.findMany({
      where,
      select: {
        id: true,
        title: true,
        description: true,
        status: true,
        priority: true,
        progress: true,
        startDate: true,
        endDate: true,
        estimatedHours: true,
        actualHours: true,
        parentId: true,
        createdAt: true,
        updatedAt: true,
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
        visionItem: {
          select: {
            id: true,
            title: true,
          },
        },
        team: {
          select: {
            id: true,
            name: true,
            color: true,
          },
        },
        assignedTo: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatar: true,
          },
        },
        _count: {
          select: {
            subActivities: true,
            comments: true,
            attachments: true,
            blockedBy: true,
            blocking: true,
          },
        },
      },
      orderBy: { [filters.sortBy]: filters.sortOrder },
      skip: (filters.page - 1) * filters.limit,
      take: filters.limit,
    });

    return NextResponse.json({
      activities,
      pagination: {
        page: filters.page,
        limit: filters.limit,
        total,
        totalPages: Math.ceil(total / filters.limit),
      },
    });
  } catch (error) {
    console.error('Error fetching activities:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/activities
 * Creates a new activity.
 */
export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!hasPermission(session.user, 'activities', 'create')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const validatedData = createActivitySchema.parse(body);

    // Verify vision exists
    const vision = await prisma.vision.findUnique({
      where: { id: validatedData.visionId },
    });

    if (!vision) {
      return NextResponse.json(
        { error: 'Vision not found' },
        { status: 404 }
      );
    }

    // Verify milestone if provided
    if (validatedData.milestoneId) {
      const milestone = await prisma.milestone.findUnique({
        where: { id: validatedData.milestoneId },
      });

      if (!milestone || milestone.visionId !== validatedData.visionId) {
        return NextResponse.json(
          { error: 'Invalid milestone' },
          { status: 400 }
        );
      }
    }

    // Verify parent activity if provided
    if (validatedData.parentId) {
      const parent = await prisma.activity.findUnique({
        where: { id: validatedData.parentId },
      });

      if (!parent) {
        return NextResponse.json(
          { error: 'Parent activity not found' },
          { status: 404 }
        );
      }

      // Ensure parent is from same vision
      if (parent.visionId !== validatedData.visionId) {
        return NextResponse.json(
          { error: 'Parent activity must be from the same vision' },
          { status: 400 }
        );
      }
    }

    // Create activity
    const activity = await prisma.activity.create({
      data: {
        title: validatedData.title,
        description: validatedData.description,
        visionId: validatedData.visionId,
        milestoneId: validatedData.milestoneId,
        visionItemId: validatedData.visionItemId,
        teamId: validatedData.teamId,
        parentId: validatedData.parentId,
        status: validatedData.status,
        priority: validatedData.priority,
        progress: validatedData.progress,
        startDate: validatedData.startDate
          ? new Date(validatedData.startDate)
          : null,
        endDate: validatedData.endDate
          ? new Date(validatedData.endDate)
          : null,
        estimatedHours: validatedData.estimatedHours,
        actualHours: validatedData.actualHours,
        assignedToId: validatedData.assignedToId,
      },
      include: {
        vision: {
          select: { id: true, title: true },
        },
        milestone: {
          select: { id: true, title: true, label: true },
        },
        team: {
          select: { id: true, name: true },
        },
        assignedTo: {
          select: { id: true, firstName: true, lastName: true },
        },
      },
    });

    // Create audit log
    await prisma.auditLog.create({
      data: {
        userId: session.user.id,
        action: 'CREATE',
        entityType: 'Activity',
        entityId: activity.id,
        changes: { created: activity },
      },
    });

    // Create notification for assigned user
    if (validatedData.assignedToId && validatedData.assignedToId !== session.user.id) {
      await prisma.notification.create({
        data: {
          userId: validatedData.assignedToId,
          type: 'ASSIGNMENT',
          title: 'New Activity Assigned',
          message: `You have been assigned to "${activity.title}"`,
          actionUrl: `/activities/${activity.id}`,
        },
      });
    }

    return NextResponse.json({ activity }, { status: 201 });
  } catch (error) {
    console.error('Error creating activity:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
