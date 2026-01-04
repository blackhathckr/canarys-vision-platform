/**
 * Team API Routes
 *
 * GET /api/teams - List all teams with filters and pagination
 * POST /api/teams - Create a new team
 */

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';
import { createTeamSchema, teamQuerySchema } from '@/lib/validations/team';
import { Prisma } from '@prisma/client';

/**
 * GET /api/teams
 * List all teams with filters, search, and pagination
 */
export async function GET(request: NextRequest) {
  try {
    // Authentication check
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Permission check
    if (!hasPermission(session.user, 'teams', 'read')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Parse and validate query parameters
    const { searchParams } = new URL(request.url);
    const queryParams = {
      search: searchParams.get('search') || undefined,
      visionId: searchParams.get('visionId') || undefined,
      parentId: searchParams.get('parentId') || undefined,
      hasParent: searchParams.get('hasParent') || undefined,
      page: searchParams.get('page') || '1',
      limit: searchParams.get('limit') || '20',
      sortBy: searchParams.get('sortBy') || 'name',
      sortOrder: searchParams.get('sortOrder') || 'asc',
    };

    const validatedQuery = teamQuerySchema.parse(queryParams);

    // Build where clause
    const where: Prisma.TeamWhereInput = {};

    if (validatedQuery.search) {
      where.OR = [
        { name: { contains: validatedQuery.search, mode: 'insensitive' } },
        { description: { contains: validatedQuery.search, mode: 'insensitive' } },
      ];
    }

    if (validatedQuery.visionId) {
      where.visionId = validatedQuery.visionId;
    }

    if (validatedQuery.parentId) {
      where.parentId = validatedQuery.parentId;
    }

    if (validatedQuery.hasParent === 'true') {
      where.parentId = { not: null };
    } else if (validatedQuery.hasParent === 'false') {
      where.parentId = null;
    }

    // Calculate pagination
    const skip = (validatedQuery.page - 1) * validatedQuery.limit;

    // Build orderBy
    const orderBy: Prisma.TeamOrderByWithRelationInput = {
      [validatedQuery.sortBy]: validatedQuery.sortOrder,
    };

    // Execute queries in parallel
    const [teams, totalCount] = await Promise.all([
      prisma.team.findMany({
        where,
        select: {
          id: true,
          name: true,
          description: true,
          color: true,
          visionId: true,
          parentId: true,
          createdAt: true,
          updatedAt: true,
          vision: {
            select: {
              id: true,
              title: true,
            },
          },
          parent: {
            select: {
              id: true,
              name: true,
            },
          },
          _count: {
            select: {
              members: true,
              subTeams: true,
              activities: true,
            },
          },
        },
        orderBy,
        skip,
        take: validatedQuery.limit,
      }),
      prisma.team.count({ where }),
    ]);

    // Calculate pagination info
    const totalPages = Math.ceil(totalCount / validatedQuery.limit);

    return NextResponse.json({
      teams,
      pagination: {
        page: validatedQuery.page,
        limit: validatedQuery.limit,
        totalCount,
        totalPages,
        hasMore: validatedQuery.page < totalPages,
      },
    });
  } catch (error) {
    console.error('Error fetching teams:', error);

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
 * POST /api/teams
 * Create a new team
 */
export async function POST(request: NextRequest) {
  try {
    // Authentication check
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Permission check
    if (!hasPermission(session.user, 'teams', 'create')) {
      return NextResponse.json(
        { error: 'You do not have permission to create teams' },
        { status: 403 }
      );
    }

    // Parse and validate request body
    const body = await request.json();
    const validatedData = createTeamSchema.parse(body);

    // Verify parent team exists if parentId provided
    if (validatedData.parentId) {
      const parentTeam = await prisma.team.findUnique({
        where: { id: validatedData.parentId },
      });

      if (!parentTeam) {
        return NextResponse.json(
          { error: 'Parent team not found' },
          { status: 400 }
        );
      }
    }

    // Verify vision exists if visionId provided
    if (validatedData.visionId) {
      const vision = await prisma.vision.findUnique({
        where: { id: validatedData.visionId },
      });

      if (!vision) {
        return NextResponse.json(
          { error: 'Vision not found' },
          { status: 400 }
        );
      }
    }

    // Create team in a transaction
    const team = await prisma.$transaction(async (tx) => {
      const newTeam = await tx.team.create({
        data: {
          name: validatedData.name,
          description: validatedData.description,
          color: validatedData.color,
          visionId: validatedData.visionId,
          parentId: validatedData.parentId,
        },
        include: {
          vision: {
            select: {
              id: true,
              title: true,
            },
          },
          parent: {
            select: {
              id: true,
              name: true,
            },
          },
          _count: {
            select: {
              members: true,
              subTeams: true,
            },
          },
        },
      });

      // Create audit log
      await tx.auditLog.create({
        data: {
          userId: session.user.id,
          action: 'CREATE',
          entityType: 'Team',
          entityId: newTeam.id,
          changes: {
            name: validatedData.name,
            visionId: validatedData.visionId,
            parentId: validatedData.parentId,
          },
        },
      });

      return newTeam;
    });

    return NextResponse.json({ team }, { status: 201 });
  } catch (error) {
    console.error('Error creating team:', error);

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
