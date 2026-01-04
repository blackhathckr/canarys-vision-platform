/**
 * Activity Detail API
 *
 * GET /api/activities/[id] - Get activity details
 * PATCH /api/activities/[id] - Update activity
 * DELETE /api/activities/[id] - Delete activity
 */

import { NextRequest, NextResponse } from 'next/server';

import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';
import { updateActivitySchema } from '@/lib/validations/activity';

interface RouteContext {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/activities/[id]
 * Returns detailed information about a specific activity.
 */
export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!hasPermission(session.user, 'activities', 'read')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { id } = await context.params;

    const activity = await prisma.activity.findUnique({
      where: { id },
      include: {
        vision: {
          select: {
            id: true,
            title: true,
            status: true,
          },
        },
        milestone: {
          select: {
            id: true,
            title: true,
            label: true,
            year: true,
            status: true,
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
        parent: {
          select: {
            id: true,
            title: true,
          },
        },
        subActivities: {
          select: {
            id: true,
            title: true,
            status: true,
            priority: true,
            progress: true,
            assignedTo: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                avatar: true,
              },
            },
          },
          orderBy: { createdAt: 'asc' },
        },
        assignedTo: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            avatar: true,
          },
        },
        blockedBy: {
          include: {
            dependsOn: {
              select: {
                id: true,
                title: true,
                status: true,
              },
            },
          },
        },
        blocking: {
          include: {
            activity: {
              select: {
                id: true,
                title: true,
                status: true,
              },
            },
          },
        },
        comments: {
          select: {
            id: true,
            content: true,
            createdAt: true,
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                avatar: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
        _count: {
          select: {
            subActivities: true,
            comments: true,
            attachments: true,
          },
        },
      },
    });

    if (!activity) {
      return NextResponse.json(
        { error: 'Activity not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ activity });
  } catch (error) {
    console.error('Error fetching activity:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/activities/[id]
 * Updates an existing activity.
 */
export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!hasPermission(session.user, 'activities', 'update')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { id } = await context.params;
    const body = await request.json();
    const validatedData = updateActivitySchema.parse(body);

    // Check if activity exists
    const existing = await prisma.activity.findUnique({
      where: { id },
      include: {
        assignedTo: {
          select: { id: true },
        },
      },
    });

    if (!existing) {
      return NextResponse.json(
        { error: 'Activity not found' },
        { status: 404 }
      );
    }

    // Build update data
    const updateData: Record<string, unknown> = {};

    if (validatedData.title !== undefined) {
      updateData.title = validatedData.title;
    }

    if (validatedData.description !== undefined) {
      updateData.description = validatedData.description;
    }

    if (validatedData.status !== undefined) {
      updateData.status = validatedData.status;

      // Auto-set progress to 100 if status is COMPLETED
      if (validatedData.status === 'COMPLETED' && validatedData.progress === undefined) {
        updateData.progress = 100;
      }
    }

    if (validatedData.priority !== undefined) {
      updateData.priority = validatedData.priority;
    }

    if (validatedData.progress !== undefined) {
      updateData.progress = validatedData.progress;
    }

    if (validatedData.startDate !== undefined) {
      updateData.startDate = validatedData.startDate
        ? new Date(validatedData.startDate)
        : null;
    }

    if (validatedData.endDate !== undefined) {
      updateData.endDate = validatedData.endDate
        ? new Date(validatedData.endDate)
        : null;
    }

    if (validatedData.estimatedHours !== undefined) {
      updateData.estimatedHours = validatedData.estimatedHours;
    }

    if (validatedData.actualHours !== undefined) {
      updateData.actualHours = validatedData.actualHours;
    }

    if (validatedData.milestoneId !== undefined) {
      updateData.milestoneId = validatedData.milestoneId;
    }

    if (validatedData.visionItemId !== undefined) {
      updateData.visionItemId = validatedData.visionItemId;
    }

    if (validatedData.teamId !== undefined) {
      updateData.teamId = validatedData.teamId;
    }

    if (validatedData.assignedToId !== undefined) {
      updateData.assignedToId = validatedData.assignedToId;
    }

    // Prevent circular parent reference
    if (validatedData.parentId !== undefined) {
      if (validatedData.parentId === id) {
        return NextResponse.json(
          { error: 'Activity cannot be its own parent' },
          { status: 400 }
        );
      }

      // Check for circular reference
      if (validatedData.parentId) {
        const isDescendant = await checkIsDescendant(id, validatedData.parentId);
        if (isDescendant) {
          return NextResponse.json(
            { error: 'Cannot set a descendant as parent (circular reference)' },
            { status: 400 }
          );
        }
      }

      updateData.parentId = validatedData.parentId;
    }

    // Update activity
    const activity = await prisma.activity.update({
      where: { id },
      data: updateData,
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
        action: 'UPDATE',
        entityType: 'Activity',
        entityId: activity.id,
        changes: { before: existing, after: activity },
      },
    });

    // Create notification if assignee changed
    const previousAssignee = existing.assignedTo?.id;
    if (
      validatedData.assignedToId &&
      validatedData.assignedToId !== previousAssignee &&
      validatedData.assignedToId !== session.user.id
    ) {
      await prisma.notification.create({
        data: {
          userId: validatedData.assignedToId,
          type: 'ASSIGNMENT',
          title: 'Activity Assigned',
          message: `You have been assigned to "${activity.title}"`,
          actionUrl: `/activities/${activity.id}`,
        },
      });
    }

    // Notify if activity completed
    if (validatedData.status === 'COMPLETED' && existing.status !== 'COMPLETED') {
      // Notify team lead or vision owner
      const vision = await prisma.vision.findUnique({
        where: { id: existing.visionId },
        select: { createdById: true },
      });

      if (vision && vision.createdById !== session.user.id) {
        await prisma.notification.create({
          data: {
            userId: vision.createdById,
            type: 'ACTIVITY_COMPLETED',
            title: 'Activity Completed',
            message: `"${activity.title}" has been marked as completed`,
            actionUrl: `/activities/${activity.id}`,
          },
        });
      }
    }

    return NextResponse.json({ activity });
  } catch (error) {
    console.error('Error updating activity:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/activities/[id]
 * Deletes an activity and its sub-activities.
 */
export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!hasPermission(session.user, 'activities', 'delete')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { id } = await context.params;

    // Check if activity exists
    const activity = await prisma.activity.findUnique({
      where: { id },
      include: {
        _count: {
          select: { subActivities: true },
        },
      },
    });

    if (!activity) {
      return NextResponse.json(
        { error: 'Activity not found' },
        { status: 404 }
      );
    }

    // Delete activity (sub-activities will have parentId set to null due to SetNull)
    await prisma.activity.delete({
      where: { id },
    });

    // Create audit log
    await prisma.auditLog.create({
      data: {
        userId: session.user.id,
        action: 'DELETE',
        entityType: 'Activity',
        entityId: id,
        changes: { deleted: activity },
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting activity:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * Check if potentialDescendant is a descendant of activityId
 */
async function checkIsDescendant(
  activityId: string,
  potentialDescendant: string
): Promise<boolean> {
  const subActivities = await prisma.activity.findMany({
    where: { parentId: activityId },
    select: { id: true },
  });

  for (const sub of subActivities) {
    if (sub.id === potentialDescendant) {
      return true;
    }

    const isDescendant = await checkIsDescendant(sub.id, potentialDescendant);
    if (isDescendant) {
      return true;
    }
  }

  return false;
}
