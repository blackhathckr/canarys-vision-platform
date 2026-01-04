/**
 * Vision API Routes
 *
 * GET /api/visions - List all visions with filters and pagination
 * POST /api/visions - Create a new vision with auto-generated milestones
 */

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';
import {
  createVisionSchema,
  visionQuerySchema,
} from '@/lib/validations/vision';
import { Prisma } from '@prisma/client';

/**
 * Helper: Generate milestones based on year span
 */
function generateMilestones(startYear: number, endYear: number) {
  const milestones = [];
  let yearIndex = 1;

  for (let year = startYear; year <= endYear; year++) {
    milestones.push({
      year,
      label: `Y${yearIndex}`,
      title: `Year ${yearIndex} Milestone`,
      order: yearIndex,
      targetDate: new Date(year, 11, 31), // End of each year
    });
    yearIndex++;
  }

  return milestones;
}

/**
 * GET /api/visions
 * List all visions with filters, search, and pagination
 */
export async function GET(request: NextRequest) {
  try {
    // Authentication check
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Permission check
    if (!hasPermission(session.user, 'visions', 'read')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Parse and validate query parameters
    const { searchParams } = new URL(request.url);
    const queryParams = {
      search: searchParams.get('search') || undefined,
      status: searchParams.get('status') || undefined,
      createdById: searchParams.get('createdById') || undefined,
      startYear: searchParams.get('startYear') || undefined,
      endYear: searchParams.get('endYear') || undefined,
      page: searchParams.get('page') || '1',
      limit: searchParams.get('limit') || '10',
      sortBy: searchParams.get('sortBy') || 'createdAt',
      sortOrder: searchParams.get('sortOrder') || 'desc',
    };

    const validatedQuery = visionQuerySchema.parse(queryParams);

    // Build where clause
    const where: Prisma.VisionWhereInput = {};

    if (validatedQuery.search) {
      where.OR = [
        { title: { contains: validatedQuery.search, mode: 'insensitive' } },
        { description: { contains: validatedQuery.search, mode: 'insensitive' } },
      ];
    }

    if (validatedQuery.status) {
      where.status = validatedQuery.status;
    }

    if (validatedQuery.createdById) {
      where.createdById = validatedQuery.createdById;
    }

    if (validatedQuery.startYear) {
      where.startYear = { gte: validatedQuery.startYear };
    }

    if (validatedQuery.endYear) {
      where.endYear = { lte: validatedQuery.endYear };
    }

    // Calculate pagination
    const skip = (validatedQuery.page - 1) * validatedQuery.limit;

    // Build orderBy
    const orderBy: Prisma.VisionOrderByWithRelationInput = {
      [validatedQuery.sortBy]: validatedQuery.sortOrder,
    };

    // Execute queries in parallel
    const [visions, totalCount] = await Promise.all([
      prisma.vision.findMany({
        where,
        select: {
          id: true,
          title: true,
          description: true,
          startYear: true,
          endYear: true,
          status: true,
          progress: true,
          createdAt: true,
          updatedAt: true,
          createdBy: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              avatar: true,
            },
          },
          _count: {
            select: {
              items: true,
              milestones: true,
              teams: true,
              activities: true,
            },
          },
        },
        orderBy,
        skip,
        take: validatedQuery.limit,
      }),
      prisma.vision.count({ where }),
    ]);

    // Calculate pagination info
    const totalPages = Math.ceil(totalCount / validatedQuery.limit);

    return NextResponse.json({
      visions,
      pagination: {
        page: validatedQuery.page,
        limit: validatedQuery.limit,
        totalCount,
        totalPages,
        hasMore: validatedQuery.page < totalPages,
      },
    });
  } catch (error) {
    console.error('Error fetching visions:', error);

    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Invalid query parameters', details: error },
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
 * POST /api/visions
 * Create a new vision with auto-generated milestones
 */
export async function POST(request: NextRequest) {
  try {
    // Authentication check
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Permission check
    if (!hasPermission(session.user, 'visions', 'create')) {
      return NextResponse.json(
        { error: 'You do not have permission to create visions' },
        { status: 403 }
      );
    }

    // Parse and validate request body
    const body = await request.json();
    const validatedData = createVisionSchema.parse(body);

    // Create vision with milestones in a transaction
    const vision = await prisma.$transaction(async (tx) => {
      // Create the vision
      const newVision = await tx.vision.create({
        data: {
          title: validatedData.title,
          description: validatedData.description,
          startYear: validatedData.startYear,
          endYear: validatedData.endYear,
          status: validatedData.status,
          createdById: session.user.id,
          milestones: {
            create: generateMilestones(
              validatedData.startYear,
              validatedData.endYear
            ),
          },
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
          action: 'CREATE',
          entityType: 'Vision',
          entityId: newVision.id,
          changes: {
            title: validatedData.title,
            startYear: validatedData.startYear,
            endYear: validatedData.endYear,
            status: validatedData.status,
          },
        },
      });

      return newVision;
    });

    return NextResponse.json({ vision }, { status: 201 });
  } catch (error) {
    console.error('Error creating vision:', error);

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
