/**
 * Vision Items API Routes
 *
 * GET /api/visions/[id]/items - List all items for a vision
 * POST /api/visions/[id]/items - Create a new vision item
 */

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';
import {
  createVisionItemSchema,
  reorderVisionItemsSchema,
} from '@/lib/validations/vision';

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/visions/[id]/items
 * List all vision items with their activities
 */
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id: visionId } = await params;

    // Authentication check
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Permission check
    if (!hasPermission(session.user, 'visions', 'read')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Check if vision exists
    const vision = await prisma.vision.findUnique({
      where: { id: visionId },
    });

    if (!vision) {
      return NextResponse.json({ error: 'Vision not found' }, { status: 404 });
    }

    // Fetch vision items
    const items = await prisma.visionItem.findMany({
      where: { visionId },
      orderBy: { order: 'asc' },
      include: {
        _count: {
          select: { activities: true },
        },
        activities: {
          select: {
            id: true,
            title: true,
            status: true,
            priority: true,
            progress: true,
          },
          take: 5,
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    return NextResponse.json({ items });
  } catch (error) {
    console.error('Error fetching vision items:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/visions/[id]/items
 * Create a new vision item
 */
export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const { id: visionId } = await params;

    // Authentication check
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Permission check
    if (!hasPermission(session.user, 'visions', 'update')) {
      return NextResponse.json(
        { error: 'You do not have permission to add vision items' },
        { status: 403 }
      );
    }

    // Check if vision exists
    const vision = await prisma.vision.findUnique({
      where: { id: visionId },
    });

    if (!vision) {
      return NextResponse.json({ error: 'Vision not found' }, { status: 404 });
    }

    // Parse and validate request body
    const body = await request.json();
    const validatedData = createVisionItemSchema.parse(body);

    // Get the next order number if not provided
    let order = validatedData.order;
    if (order === undefined) {
      const lastItem = await prisma.visionItem.findFirst({
        where: { visionId },
        orderBy: { order: 'desc' },
        select: { order: true },
      });
      order = (lastItem?.order ?? 0) + 1;
    }

    // Create the vision item
    const item = await prisma.$transaction(async (tx) => {
      const newItem = await tx.visionItem.create({
        data: {
          visionId,
          title: validatedData.title,
          description: validatedData.description,
          order,
        },
      });

      // Create audit log
      await tx.auditLog.create({
        data: {
          userId: session.user.id,
          action: 'CREATE',
          entityType: 'VisionItem',
          entityId: newItem.id,
          changes: {
            visionId,
            title: validatedData.title,
          },
        },
      });

      return newItem;
    });

    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    console.error('Error creating vision item:', error);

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
 * PATCH /api/visions/[id]/items
 * Reorder vision items (for drag-and-drop)
 */
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const { id: visionId } = await params;

    // Authentication check
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Permission check
    if (!hasPermission(session.user, 'visions', 'update')) {
      return NextResponse.json(
        { error: 'You do not have permission to reorder vision items' },
        { status: 403 }
      );
    }

    // Check if vision exists
    const vision = await prisma.vision.findUnique({
      where: { id: visionId },
    });

    if (!vision) {
      return NextResponse.json({ error: 'Vision not found' }, { status: 404 });
    }

    // Parse and validate request body
    const body = await request.json();
    const validatedData = reorderVisionItemsSchema.parse(body);

    // Update all items in a transaction
    await prisma.$transaction(
      validatedData.items.map((item) =>
        prisma.visionItem.update({
          where: { id: item.id },
          data: { order: item.order },
        })
      )
    );

    // Fetch updated items
    const items = await prisma.visionItem.findMany({
      where: { visionId },
      orderBy: { order: 'asc' },
    });

    return NextResponse.json({ items });
  } catch (error) {
    console.error('Error reordering vision items:', error);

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
