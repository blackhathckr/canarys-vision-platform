/**
 * Fishbone Items API Routes
 *
 * Handles creating, updating, and deleting fishbone items (causes).
 */

import { NextRequest, NextResponse } from 'next/server';

import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';
import {
  createFishboneItemSchema,
  updateFishboneItemSchema,
} from '@/lib/validations/fishbone';

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * POST /api/fishbone/[id]/items
 * Create a new fishbone item (cause)
 */
export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!hasPermission(session.user, 'reviews', 'update')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { id } = await params;

    // Check if diagram exists
    const diagram = await prisma.fishboneDiagram.findUnique({
      where: { id },
    });

    if (!diagram) {
      return NextResponse.json(
        { error: 'Fishbone diagram not found' },
        { status: 404 }
      );
    }

    // Parse and validate request body
    const body = await request.json();
    const validationResult = createFishboneItemSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validationResult.error.errors },
        { status: 400 }
      );
    }

    const data = validationResult.data;

    // Check if category exists and belongs to this diagram
    const category = await prisma.fishboneCategory.findFirst({
      where: {
        id: data.categoryId,
        fishboneDiagramId: id,
      },
    });

    if (!category) {
      return NextResponse.json(
        { error: 'Category not found' },
        { status: 404 }
      );
    }

    // Verify challenge exists if provided
    if (data.challengeId) {
      const challenge = await prisma.challenge.findUnique({
        where: { id: data.challengeId },
      });

      if (!challenge) {
        return NextResponse.json(
          { error: 'Challenge not found' },
          { status: 404 }
        );
      }
    }

    // Get max order if not provided
    let order = data.order;
    if (order === undefined) {
      const maxOrder = await prisma.fishboneItem.aggregate({
        where: { categoryId: data.categoryId },
        _max: { order: true },
      });
      order = (maxOrder._max.order ?? -1) + 1;
    }

    // Create item
    const item = await prisma.fishboneItem.create({
      data: {
        categoryId: data.categoryId,
        cause: data.cause,
        subCause: data.subCause || null,
        challengeId: data.challengeId || null,
        order,
      },
      include: {
        challenge: {
          select: {
            id: true,
            title: true,
            severity: true,
            status: true,
          },
        },
      },
    });

    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    console.error('Error creating fishbone item:', error);
    return NextResponse.json(
      { error: 'Failed to create fishbone item' },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/fishbone/[id]/items
 * Update a fishbone item
 */
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!hasPermission(session.user, 'reviews', 'update')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Parse request body
    const body = await request.json();
    const { itemId, ...updateData } = body;

    if (!itemId) {
      return NextResponse.json(
        { error: 'itemId is required' },
        { status: 400 }
      );
    }

    // Validate update data
    const validationResult = updateFishboneItemSchema.safeParse(updateData);

    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validationResult.error.errors },
        { status: 400 }
      );
    }

    const data = validationResult.data;

    // Check if item exists
    const existingItem = await prisma.fishboneItem.findUnique({
      where: { id: itemId },
    });

    if (!existingItem) {
      return NextResponse.json(
        { error: 'Item not found' },
        { status: 404 }
      );
    }

    // Update item
    const item = await prisma.fishboneItem.update({
      where: { id: itemId },
      data: {
        ...(data.cause && { cause: data.cause }),
        ...(data.subCause !== undefined && { subCause: data.subCause }),
        ...(data.challengeId !== undefined && { challengeId: data.challengeId }),
        ...(data.order !== undefined && { order: data.order }),
      },
      include: {
        challenge: {
          select: {
            id: true,
            title: true,
            severity: true,
            status: true,
          },
        },
      },
    });

    return NextResponse.json({ item });
  } catch (error) {
    console.error('Error updating fishbone item:', error);
    return NextResponse.json(
      { error: 'Failed to update fishbone item' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/fishbone/[id]/items
 * Delete a fishbone item
 */
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!hasPermission(session.user, 'reviews', 'update')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const itemId = searchParams.get('itemId');

    if (!itemId) {
      return NextResponse.json(
        { error: 'itemId is required' },
        { status: 400 }
      );
    }

    // Check if item exists
    const existingItem = await prisma.fishboneItem.findUnique({
      where: { id: itemId },
    });

    if (!existingItem) {
      return NextResponse.json(
        { error: 'Item not found' },
        { status: 404 }
      );
    }

    // Delete item
    await prisma.fishboneItem.delete({
      where: { id: itemId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting fishbone item:', error);
    return NextResponse.json(
      { error: 'Failed to delete fishbone item' },
      { status: 500 }
    );
  }
}
