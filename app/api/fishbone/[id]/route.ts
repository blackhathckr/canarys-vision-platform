/**
 * Fishbone Diagram Detail API Routes
 *
 * Handles individual fishbone diagram operations (GET, PATCH, DELETE).
 */

import { NextRequest, NextResponse } from 'next/server';

import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';
import { updateFishboneDiagramSchema } from '@/lib/validations/fishbone';

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/fishbone/[id]
 * Get a single fishbone diagram by ID
 */
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    const diagram = await prisma.fishboneDiagram.findUnique({
      where: { id },
      include: {
        review: {
          select: {
            id: true,
            title: true,
            period: true,
            status: true,
            vision: {
              select: {
                id: true,
                title: true,
              },
            },
          },
        },
        categories: {
          orderBy: { order: 'asc' },
          include: {
            items: {
              orderBy: { order: 'asc' },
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
            },
          },
        },
      },
    });

    if (!diagram) {
      return NextResponse.json(
        { error: 'Fishbone diagram not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ diagram });
  } catch (error) {
    console.error('Error fetching fishbone diagram:', error);
    return NextResponse.json(
      { error: 'Failed to fetch fishbone diagram' },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/fishbone/[id]
 * Update a fishbone diagram
 */
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check permissions
    if (!hasPermission(session.user, 'reviews', 'update')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { id } = await params;

    // Check if diagram exists
    const existingDiagram = await prisma.fishboneDiagram.findUnique({
      where: { id },
    });

    if (!existingDiagram) {
      return NextResponse.json(
        { error: 'Fishbone diagram not found' },
        { status: 404 }
      );
    }

    // Parse and validate request body
    const body = await request.json();
    const validationResult = updateFishboneDiagramSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validationResult.error.errors },
        { status: 400 }
      );
    }

    const data = validationResult.data;

    // Update diagram
    const diagram = await prisma.fishboneDiagram.update({
      where: { id },
      data: {
        ...(data.title && { title: data.title }),
        ...(data.problem && { problem: data.problem }),
        ...(data.reviewId !== undefined && { reviewId: data.reviewId }),
      },
      include: {
        review: {
          select: {
            id: true,
            title: true,
            period: true,
          },
        },
        categories: {
          orderBy: { order: 'asc' },
          include: {
            items: {
              orderBy: { order: 'asc' },
            },
          },
        },
      },
    });

    // Create audit log
    await prisma.auditLog.create({
      data: {
        userId: session.user.id,
        action: 'UPDATE',
        entityType: 'FishboneDiagram',
        entityId: id,
        changes: {
          before: existingDiagram,
          after: data,
        },
      },
    });

    return NextResponse.json({ diagram });
  } catch (error) {
    console.error('Error updating fishbone diagram:', error);
    return NextResponse.json(
      { error: 'Failed to update fishbone diagram' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/fishbone/[id]
 * Delete a fishbone diagram
 */
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check permissions
    if (!hasPermission(session.user, 'reviews', 'delete')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { id } = await params;

    // Check if diagram exists
    const existingDiagram = await prisma.fishboneDiagram.findUnique({
      where: { id },
    });

    if (!existingDiagram) {
      return NextResponse.json(
        { error: 'Fishbone diagram not found' },
        { status: 404 }
      );
    }

    // Delete diagram (cascade will handle categories and items)
    await prisma.fishboneDiagram.delete({
      where: { id },
    });

    // Create audit log
    await prisma.auditLog.create({
      data: {
        userId: session.user.id,
        action: 'DELETE',
        entityType: 'FishboneDiagram',
        entityId: id,
        changes: { deleted: existingDiagram },
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting fishbone diagram:', error);
    return NextResponse.json(
      { error: 'Failed to delete fishbone diagram' },
      { status: 500 }
    );
  }
}
