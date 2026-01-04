/**
 * Vision Item Detail API Routes
 *
 * GET /api/visions/[id]/items/[itemId] - Get vision item details
 * PATCH /api/visions/[id]/items/[itemId] - Update vision item
 * DELETE /api/visions/[id]/items/[itemId] - Delete vision item
 */

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';
import { updateVisionItemSchema } from '@/lib/validations/vision';

interface RouteParams {
  params: Promise<{ id: string; itemId: string }>;
}

/**
 * GET /api/visions/[id]/items/[itemId]
 * Get vision item details with activities
 */
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id: visionId, itemId } = await params;

    // Authentication check
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Permission check
    if (!hasPermission(session.user, 'visions', 'read')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Fetch vision item
    const item = await prisma.visionItem.findFirst({
      where: {
        id: itemId,
        visionId,
      },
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
        _count: {
          select: { activities: true },
        },
      },
    });

    if (!item) {
      return NextResponse.json(
        { error: 'Vision item not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ item });
  } catch (error) {
    console.error('Error fetching vision item:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/visions/[id]/items/[itemId]
 * Update vision item
 */
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const { id: visionId, itemId } = await params;

    // Authentication check
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Permission check
    if (!hasPermission(session.user, 'visions', 'update')) {
      return NextResponse.json(
        { error: 'You do not have permission to update vision items' },
        { status: 403 }
      );
    }

    // Check if item exists
    const existingItem = await prisma.visionItem.findFirst({
      where: {
        id: itemId,
        visionId,
      },
    });

    if (!existingItem) {
      return NextResponse.json(
        { error: 'Vision item not found' },
        { status: 404 }
      );
    }

    // Parse and validate request body
    const body = await request.json();
    const validatedData = updateVisionItemSchema.parse(body);

    // Update the item
    const item = await prisma.$transaction(async (tx) => {
      const updatedItem = await tx.visionItem.update({
        where: { id: itemId },
        data: {
          ...(validatedData.title && { title: validatedData.title }),
          ...(validatedData.description !== undefined && {
            description: validatedData.description,
          }),
          ...(validatedData.order !== undefined && { order: validatedData.order }),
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
          entityType: 'VisionItem',
          entityId: itemId,
          changes: {
            before: existingItem,
            after: validatedData,
          },
        },
      });

      // If progress updated, recalculate vision progress
      if (validatedData.progress !== undefined) {
        const allItems = await tx.visionItem.findMany({
          where: { visionId },
          select: { progress: true },
        });

        const avgProgress =
          allItems.reduce((sum, i) => sum + i.progress, 0) / allItems.length;

        await tx.vision.update({
          where: { id: visionId },
          data: { progress: avgProgress },
        });
      }

      return updatedItem;
    });

    return NextResponse.json({ item });
  } catch (error) {
    console.error('Error updating vision item:', error);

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
 * DELETE /api/visions/[id]/items/[itemId]
 * Delete vision item
 */
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const { id: visionId, itemId } = await params;

    // Authentication check
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Permission check
    if (!hasPermission(session.user, 'visions', 'update')) {
      return NextResponse.json(
        { error: 'You do not have permission to delete vision items' },
        { status: 403 }
      );
    }

    // Check if item exists
    const existingItem = await prisma.visionItem.findFirst({
      where: {
        id: itemId,
        visionId,
      },
    });

    if (!existingItem) {
      return NextResponse.json(
        { error: 'Vision item not found' },
        { status: 404 }
      );
    }

    // Delete the item
    await prisma.$transaction(async (tx) => {
      // Create audit log before deletion
      await tx.auditLog.create({
        data: {
          userId: session.user.id,
          action: 'DELETE',
          entityType: 'VisionItem',
          entityId: itemId,
          changes: {
            deleted: {
              title: existingItem.title,
              visionId,
            },
          },
        },
      });

      // Delete the item (cascade will handle activities)
      await tx.visionItem.delete({
        where: { id: itemId },
      });

      // Reorder remaining items
      const remainingItems = await tx.visionItem.findMany({
        where: { visionId },
        orderBy: { order: 'asc' },
      });

      for (let i = 0; i < remainingItems.length; i++) {
        if (remainingItems[i].order !== i + 1) {
          await tx.visionItem.update({
            where: { id: remainingItems[i].id },
            data: { order: i + 1 },
          });
        }
      }

      // Recalculate vision progress
      const allItems = await tx.visionItem.findMany({
        where: { visionId },
        select: { progress: true },
      });

      const avgProgress =
        allItems.length > 0
          ? allItems.reduce((sum, i) => sum + i.progress, 0) / allItems.length
          : 0;

      await tx.vision.update({
        where: { id: visionId },
        data: { progress: avgProgress },
      });
    });

    return NextResponse.json({ message: 'Vision item deleted successfully' });
  } catch (error) {
    console.error('Error deleting vision item:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
