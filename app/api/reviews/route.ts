/**
 * Reviews API Routes
 *
 * GET /api/reviews - List reviews with filtering and pagination
 * POST /api/reviews - Create a new review
 */

import { NextRequest, NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';

import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';
import { createReviewSchema, reviewQuerySchema } from '@/lib/validations/review';

/**
 * GET /api/reviews
 * List reviews with filtering and pagination
 */
export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!hasPermission(session.user, 'reviews', 'read')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Parse query parameters
    const { searchParams } = new URL(request.url);
    const query = reviewQuerySchema.parse({
      visionId: searchParams.get('visionId') || undefined,
      milestoneId: searchParams.get('milestoneId') || undefined,
      teamId: searchParams.get('teamId') || undefined,
      status: searchParams.get('status') || undefined,
      period: searchParams.get('period') || undefined,
      search: searchParams.get('search') || undefined,
      page: searchParams.get('page') || undefined,
      limit: searchParams.get('limit') || undefined,
      sortBy: searchParams.get('sortBy') || undefined,
      sortOrder: searchParams.get('sortOrder') || undefined,
    });

    // Build where clause
    const where: Prisma.ReviewWhereInput = {};

    if (query.visionId) {
      where.visionId = query.visionId;
    }

    if (query.milestoneId) {
      where.milestoneId = query.milestoneId;
    }

    if (query.teamId) {
      where.teamId = query.teamId;
    }

    if (query.status) {
      where.status = query.status;
    }

    if (query.period) {
      where.period = { contains: query.period, mode: 'insensitive' };
    }

    if (query.search) {
      where.OR = [
        { title: { contains: query.search, mode: 'insensitive' } },
        { summary: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    // Get total count
    const total = await prisma.review.count({ where });

    // Fetch reviews
    const reviews = await prisma.review.findMany({
      where,
      orderBy: { [query.sortBy]: query.sortOrder },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
      include: {
        vision: {
          select: {
            id: true,
            title: true,
          },
        },
        milestone: {
          select: {
            id: true,
            title: true,
            label: true,
          },
        },
        team: {
          select: {
            id: true,
            name: true,
            color: true,
          },
        },
        _count: {
          select: {
            features: true,
            challenges: true,
            documents: true,
            fishboneDiagrams: true,
          },
        },
      },
    });

    return NextResponse.json({
      reviews,
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.ceil(total / query.limit),
      },
    });
  } catch (error) {
    console.error('Error fetching reviews:', error);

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
 * POST /api/reviews
 * Create a new review
 */
export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!hasPermission(session.user, 'reviews', 'create')) {
      return NextResponse.json(
        { error: 'You do not have permission to create reviews' },
        { status: 403 }
      );
    }

    // Parse and validate request body
    const body = await request.json();
    const validatedData = createReviewSchema.parse(body);

    // Verify vision exists
    const vision = await prisma.vision.findUnique({
      where: { id: validatedData.visionId },
      select: { id: true },
    });

    if (!vision) {
      return NextResponse.json({ error: 'Vision not found' }, { status: 404 });
    }

    // Verify milestone exists if provided
    if (validatedData.milestoneId) {
      const milestone = await prisma.milestone.findUnique({
        where: { id: validatedData.milestoneId },
        select: { id: true, visionId: true },
      });

      if (!milestone) {
        return NextResponse.json(
          { error: 'Milestone not found' },
          { status: 404 }
        );
      }

      if (milestone.visionId !== validatedData.visionId) {
        return NextResponse.json(
          { error: 'Milestone does not belong to the specified vision' },
          { status: 400 }
        );
      }
    }

    // Verify team exists if provided
    if (validatedData.teamId) {
      const team = await prisma.team.findUnique({
        where: { id: validatedData.teamId },
        select: { id: true },
      });

      if (!team) {
        return NextResponse.json({ error: 'Team not found' }, { status: 404 });
      }
    }

    // Create review
    const review = await prisma.$transaction(async (tx) => {
      const newReview = await tx.review.create({
        data: {
          visionId: validatedData.visionId,
          milestoneId: validatedData.milestoneId || null,
          teamId: validatedData.teamId || null,
          title: validatedData.title,
          reviewDate: new Date(validatedData.reviewDate),
          period: validatedData.period,
          summary: validatedData.summary || null,
          status: validatedData.status || 'DRAFT',
          versionControl: validatedData.versionControl || null,
          accomplishments: validatedData.accomplishments || null,
        },
        include: {
          vision: {
            select: {
              id: true,
              title: true,
            },
          },
          milestone: {
            select: {
              id: true,
              title: true,
            },
          },
          team: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });

      // Create audit log
      await tx.auditLog.create({
        data: {
          userId: session.user.id,
          action: 'CREATE',
          entityType: 'Review',
          entityId: newReview.id,
          changes: {
            created: {
              title: newReview.title,
              period: newReview.period,
              status: newReview.status,
            },
          },
        },
      });

      return newReview;
    });

    return NextResponse.json({ review }, { status: 201 });
  } catch (error) {
    console.error('Error creating review:', error);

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
