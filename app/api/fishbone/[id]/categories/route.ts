/**
 * Fishbone Categories API Routes
 *
 * Handles creating and managing categories for a fishbone diagram.
 */

import { NextRequest, NextResponse } from 'next/server';

import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';
import { createFishboneCategorySchema } from '@/lib/validations/fishbone';

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/fishbone/[id]/categories
 * Get all categories for a fishbone diagram
 */
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    const categories = await prisma.fishboneCategory.findMany({
      where: { fishboneDiagramId: id },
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
        _count: {
          select: { items: true },
        },
      },
    });

    return NextResponse.json({ categories });
  } catch (error) {
    console.error('Error fetching categories:', error);
    return NextResponse.json(
      { error: 'Failed to fetch categories' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/fishbone/[id]/categories
 * Create a new category for a fishbone diagram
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
    const validationResult = createFishboneCategorySchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validationResult.error.errors },
        { status: 400 }
      );
    }

    const data = validationResult.data;

    // Get max order if not provided
    let order = data.order;
    if (order === undefined) {
      const maxOrder = await prisma.fishboneCategory.aggregate({
        where: { fishboneDiagramId: id },
        _max: { order: true },
      });
      order = (maxOrder._max.order ?? -1) + 1;
    }

    // Create category
    const category = await prisma.fishboneCategory.create({
      data: {
        fishboneDiagramId: id,
        name: data.name,
        color: data.color || '#6B7280',
        order,
      },
      include: {
        items: true,
      },
    });

    return NextResponse.json({ category }, { status: 201 });
  } catch (error) {
    console.error('Error creating category:', error);
    return NextResponse.json(
      { error: 'Failed to create category' },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/fishbone/[id]/categories
 * Reorder categories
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

    const { id } = await params;
    const body = await request.json();

    if (!Array.isArray(body.categoryIds)) {
      return NextResponse.json(
        { error: 'categoryIds array is required' },
        { status: 400 }
      );
    }

    // Update order for each category
    await prisma.$transaction(
      body.categoryIds.map((categoryId: string, index: number) =>
        prisma.fishboneCategory.update({
          where: { id: categoryId },
          data: { order: index },
        })
      )
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error reordering categories:', error);
    return NextResponse.json(
      { error: 'Failed to reorder categories' },
      { status: 500 }
    );
  }
}
