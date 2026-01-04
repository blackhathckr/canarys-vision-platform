/**
 * Fishbone Diagrams API Routes
 *
 * Handles listing and creating fishbone diagrams.
 */

import { NextRequest, NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';

import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';
import {
  createFishboneDiagramSchema,
  fishboneQuerySchema,
  DEFAULT_CATEGORIES,
} from '@/lib/validations/fishbone';

/**
 * GET /api/fishbone
 * List fishbone diagrams with filtering and pagination
 */
export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Parse query parameters
    const { searchParams } = new URL(request.url);
    const queryResult = fishboneQuerySchema.safeParse({
      reviewId: searchParams.get('reviewId'),
      search: searchParams.get('search'),
      page: searchParams.get('page'),
      limit: searchParams.get('limit'),
    });

    if (!queryResult.success) {
      return NextResponse.json(
        { error: 'Invalid query parameters', details: queryResult.error.errors },
        { status: 400 }
      );
    }

    const { reviewId, search, page, limit } = queryResult.data;

    // Build where clause
    const where: Prisma.FishboneDiagramWhereInput = {};

    if (reviewId) {
      where.reviewId = reviewId;
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { problem: { contains: search, mode: 'insensitive' } },
      ];
    }

    // Fetch diagrams with pagination
    const [diagrams, total] = await Promise.all([
      prisma.fishboneDiagram.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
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
              _count: {
                select: { items: true },
              },
            },
          },
          _count: {
            select: {
              categories: true,
            },
          },
        },
      }),
      prisma.fishboneDiagram.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
      diagrams,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasMore: page < totalPages,
      },
    });
  } catch (error) {
    console.error('Error fetching fishbone diagrams:', error);
    return NextResponse.json(
      { error: 'Failed to fetch fishbone diagrams' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/fishbone
 * Create a new fishbone diagram
 */
export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check permissions
    if (!hasPermission(session.user, 'reviews', 'create')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Parse and validate request body
    const body = await request.json();
    const validationResult = createFishboneDiagramSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validationResult.error.errors },
        { status: 400 }
      );
    }

    const data = validationResult.data;

    // Verify review exists if provided
    if (data.reviewId) {
      const review = await prisma.review.findUnique({
        where: { id: data.reviewId },
      });

      if (!review) {
        return NextResponse.json(
          { error: 'Review not found' },
          { status: 404 }
        );
      }
    }

    // Determine categories to create
    const categoriesToCreate = data.useDefaultCategories
      ? DEFAULT_CATEGORIES.map((cat, index) => ({
          name: cat.name,
          color: cat.color,
          order: index,
        }))
      : data.categories || [];

    // Create diagram with categories
    const diagram = await prisma.fishboneDiagram.create({
      data: {
        title: data.title,
        problem: data.problem,
        reviewId: data.reviewId || null,
        categories: {
          create: categoriesToCreate,
        },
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
        action: 'CREATE',
        entityType: 'FishboneDiagram',
        entityId: diagram.id,
        changes: { created: data },
      },
    });

    return NextResponse.json({ diagram }, { status: 201 });
  } catch (error) {
    console.error('Error creating fishbone diagram:', error);
    return NextResponse.json(
      { error: 'Failed to create fishbone diagram' },
      { status: 500 }
    );
  }
}
