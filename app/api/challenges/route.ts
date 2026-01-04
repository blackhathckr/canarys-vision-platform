/**
 * Challenges API Routes
 *
 * Handles listing and creating challenges.
 */

import { NextRequest, NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';

import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';
import {
  createChallengeSchema,
  challengeQuerySchema,
} from '@/lib/validations/challenge';

/**
 * GET /api/challenges
 * List challenges with filtering, pagination, and sorting
 */
export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Parse query parameters
    const { searchParams } = new URL(request.url);
    const queryResult = challengeQuerySchema.safeParse({
      visionId: searchParams.get('visionId'),
      reviewId: searchParams.get('reviewId'),
      status: searchParams.get('status'),
      severity: searchParams.get('severity'),
      assignedToId: searchParams.get('assignedToId'),
      search: searchParams.get('search'),
      page: searchParams.get('page'),
      limit: searchParams.get('limit'),
      sortBy: searchParams.get('sortBy'),
      sortOrder: searchParams.get('sortOrder'),
    });

    if (!queryResult.success) {
      return NextResponse.json(
        { error: 'Invalid query parameters', details: queryResult.error.errors },
        { status: 400 }
      );
    }

    const {
      visionId,
      reviewId,
      status,
      severity,
      assignedToId,
      search,
      page,
      limit,
      sortBy,
      sortOrder,
    } = queryResult.data;

    // Build where clause
    const where: Prisma.ChallengeWhereInput = {};

    if (visionId) {
      where.visionId = visionId;
    }

    if (reviewId) {
      where.reviewId = reviewId;
    }

    if (status) {
      where.status = status;
    }

    if (severity) {
      where.severity = severity;
    }

    if (assignedToId) {
      where.assignedToId = assignedToId;
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    // Build orderBy
    const orderBy: Prisma.ChallengeOrderByWithRelationInput = {
      [sortBy]: sortOrder,
    };

    // Fetch challenges with pagination
    const [challenges, total] = await Promise.all([
      prisma.challenge.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          vision: {
            select: {
              id: true,
              title: true,
            },
          },
          review: {
            select: {
              id: true,
              title: true,
              period: true,
            },
          },
          _count: {
            select: {
              comments: true,
              fishboneItems: true,
            },
          },
        },
      }),
      prisma.challenge.count({ where }),
    ]);

    // Calculate pagination info
    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
      challenges,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasMore: page < totalPages,
      },
    });
  } catch (error) {
    console.error('Error fetching challenges:', error);
    return NextResponse.json(
      { error: 'Failed to fetch challenges' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/challenges
 * Create a new challenge
 */
export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check permissions
    if (!hasPermission(session.user, 'challenges', 'create')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Parse and validate request body
    const body = await request.json();
    const validationResult = createChallengeSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validationResult.error.errors },
        { status: 400 }
      );
    }

    const data = validationResult.data;

    // Verify vision exists if provided
    if (data.visionId) {
      const vision = await prisma.vision.findUnique({
        where: { id: data.visionId },
      });

      if (!vision) {
        return NextResponse.json(
          { error: 'Vision not found' },
          { status: 404 }
        );
      }
    }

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

    // Create challenge
    const challenge = await prisma.challenge.create({
      data: {
        title: data.title,
        description: data.description,
        visionId: data.visionId || null,
        reviewId: data.reviewId || null,
        severity: data.severity,
        status: data.status,
        impact: data.impact || null,
        mitigation: data.mitigation || null,
        assignedToId: data.assignedToId || null,
        identifiedDate: data.identifiedDate
          ? new Date(data.identifiedDate)
          : new Date(),
      },
      include: {
        vision: {
          select: {
            id: true,
            title: true,
          },
        },
        review: {
          select: {
            id: true,
            title: true,
            period: true,
          },
        },
      },
    });

    // Create audit log
    await prisma.auditLog.create({
      data: {
        userId: session.user.id,
        action: 'CREATE',
        entityType: 'Challenge',
        entityId: challenge.id,
        changes: { created: data },
      },
    });

    return NextResponse.json({ challenge }, { status: 201 });
  } catch (error) {
    console.error('Error creating challenge:', error);
    return NextResponse.json(
      { error: 'Failed to create challenge' },
      { status: 500 }
    );
  }
}
