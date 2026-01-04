/**
 * Risk Detail API
 *
 * Get, update, and delete individual risks.
 */

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';
import { updateRiskSchema } from '@/lib/validations/risk';

/**
 * GET /api/risks/[id]
 * Get a single risk by ID
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const risk = await prisma.risk.findUnique({
      where: { id: params.id },
      include: {
        vision: {
          select: {
            id: true,
            title: true,
            status: true,
          },
        },
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
        _count: {
          select: {
            comments: true,
          },
        },
      },
    });

    if (!risk) {
      return NextResponse.json({ error: 'Risk not found' }, { status: 404 });
    }

    return NextResponse.json({
      ...risk,
      identifiedDate: risk.identifiedDate.toISOString(),
      reviewDate: risk.reviewDate?.toISOString() || null,
      createdAt: risk.createdAt.toISOString(),
      updatedAt: risk.updatedAt.toISOString(),
    });
  } catch (error) {
    console.error('Error fetching risk:', error);
    return NextResponse.json(
      { error: 'Failed to fetch risk' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/risks/[id]
 * Update a risk
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!hasPermission(session.user, 'risks', 'update')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const data = updateRiskSchema.parse(body);

    const risk = await prisma.risk.update({
      where: { id: params.id },
      data: {
        ...data,
        reviewDate: data.reviewDate ? new Date(data.reviewDate) : undefined,
      },
      include: {
        vision: {
          select: {
            id: true,
            title: true,
            status: true,
          },
        },
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
      },
    });

    return NextResponse.json({
      ...risk,
      identifiedDate: risk.identifiedDate.toISOString(),
      reviewDate: risk.reviewDate?.toISOString() || null,
      createdAt: risk.createdAt.toISOString(),
      updatedAt: risk.updatedAt.toISOString(),
    });
  } catch (error) {
    console.error('Error updating risk:', error);
    return NextResponse.json(
      { error: 'Failed to update risk' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/risks/[id]
 * Delete a risk
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!hasPermission(session.user, 'risks', 'delete')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await prisma.risk.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting risk:', error);
    return NextResponse.json(
      { error: 'Failed to delete risk' },
      { status: 500 }
    );
  }
}
