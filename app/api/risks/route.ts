/**
 * Risks API
 *
 * List and create risks.
 */

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';
import { createRiskSchema, riskQuerySchema } from '@/lib/validations/risk';

/**
 * GET /api/risks
 * List all risks with optional filters
 */
export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const query = riskQuerySchema.parse({
      visionId: searchParams.get('visionId'),
      category: searchParams.get('category'),
      severity: searchParams.get('severity'),
      probability: searchParams.get('probability'),
      status: searchParams.get('status'),
      search: searchParams.get('search'),
      page: searchParams.get('page'),
      limit: searchParams.get('limit'),
    });

    // Build where clause
    const where: Record<string, unknown> = {};

    if (query.visionId) {
      where.visionId = query.visionId;
    }

    if (query.category) {
      where.category = query.category;
    }

    if (query.severity) {
      where.severity = query.severity;
    }

    if (query.probability) {
      where.probability = query.probability;
    }

    if (query.status) {
      where.status = query.status;
    }

    if (query.search) {
      where.OR = [
        { title: { contains: query.search, mode: 'insensitive' } },
        { description: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const skip = (query.page - 1) * query.limit;

    const [risks, total] = await Promise.all([
      prisma.risk.findMany({
        where,
        orderBy: [{ severity: 'desc' }, { probability: 'desc' }, { identifiedDate: 'desc' }],
        skip,
        take: query.limit,
        include: {
          vision: {
            select: {
              id: true,
              title: true,
              status: true,
            },
          },
          _count: {
            select: {
              comments: true,
            },
          },
        },
      }),
      prisma.risk.count({ where }),
    ]);

    // Serialize dates
    const serializedRisks = risks.map((r) => ({
      ...r,
      identifiedDate: r.identifiedDate.toISOString(),
      reviewDate: r.reviewDate?.toISOString() || null,
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
    }));

    return NextResponse.json({
      risks: serializedRisks,
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.ceil(total / query.limit),
      },
    });
  } catch (error) {
    console.error('Error fetching risks:', error);
    return NextResponse.json(
      { error: 'Failed to fetch risks' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/risks
 * Create a new risk
 */
export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!hasPermission(session.user, 'risks', 'create')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const data = createRiskSchema.parse(body);

    const risk = await prisma.risk.create({
      data: {
        ...data,
        reviewDate: data.reviewDate ? new Date(data.reviewDate) : null,
      },
      include: {
        vision: {
          select: {
            id: true,
            title: true,
            status: true,
          },
        },
      },
    });

    return NextResponse.json(
      {
        ...risk,
        identifiedDate: risk.identifiedDate.toISOString(),
        reviewDate: risk.reviewDate?.toISOString() || null,
        createdAt: risk.createdAt.toISOString(),
        updatedAt: risk.updatedAt.toISOString(),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating risk:', error);
    return NextResponse.json(
      { error: 'Failed to create risk' },
      { status: 500 }
    );
  }
}
