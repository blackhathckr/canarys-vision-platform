/**
 * Challenge Detail API Routes
 *
 * Handles individual challenge operations (GET, PATCH, DELETE).
 */

import { NextRequest, NextResponse } from 'next/server';

import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';
import { updateChallengeSchema } from '@/lib/validations/challenge';

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/challenges/[id]
 * Get a single challenge by ID
 */
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    const challenge = await prisma.challenge.findUnique({
      where: { id },
      include: {
        vision: {
          select: {
            id: true,
            title: true,
            status: true,
          },
        },
        review: {
          select: {
            id: true,
            title: true,
            period: true,
            status: true,
          },
        },
        comments: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                avatar: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
        fishboneItems: {
          include: {
            category: {
              include: {
                diagram: {
                  select: {
                    id: true,
                    title: true,
                  },
                },
              },
            },
          },
        },
        _count: {
          select: {
            comments: true,
            fishboneItems: true,
          },
        },
      },
    });

    if (!challenge) {
      return NextResponse.json(
        { error: 'Challenge not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ challenge });
  } catch (error) {
    console.error('Error fetching challenge:', error);
    return NextResponse.json(
      { error: 'Failed to fetch challenge' },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/challenges/[id]
 * Update a challenge
 */
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check permissions
    if (!hasPermission(session.user, 'challenges', 'update')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { id } = await params;

    // Check if challenge exists
    const existingChallenge = await prisma.challenge.findUnique({
      where: { id },
    });

    if (!existingChallenge) {
      return NextResponse.json(
        { error: 'Challenge not found' },
        { status: 404 }
      );
    }

    // Parse and validate request body
    const body = await request.json();
    const validationResult = updateChallengeSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validationResult.error.errors },
        { status: 400 }
      );
    }

    const data = validationResult.data;

    // Build update data
    const updateData: Record<string, unknown> = {};

    if (data.title !== undefined) updateData.title = data.title;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.severity !== undefined) updateData.severity = data.severity;
    if (data.status !== undefined) {
      updateData.status = data.status;
      // Set resolved date when status changes to RESOLVED or CLOSED
      if (
        (data.status === 'RESOLVED' || data.status === 'CLOSED') &&
        existingChallenge.status !== 'RESOLVED' &&
        existingChallenge.status !== 'CLOSED'
      ) {
        updateData.resolvedDate = new Date();
      }
      // Clear resolved date if status changes from RESOLVED/CLOSED to something else
      if (
        data.status !== 'RESOLVED' &&
        data.status !== 'CLOSED' &&
        (existingChallenge.status === 'RESOLVED' ||
          existingChallenge.status === 'CLOSED')
      ) {
        updateData.resolvedDate = null;
      }
    }
    if (data.impact !== undefined) updateData.impact = data.impact;
    if (data.mitigation !== undefined) updateData.mitigation = data.mitigation;
    if (data.assignedToId !== undefined) updateData.assignedToId = data.assignedToId;
    if (data.visionId !== undefined) updateData.visionId = data.visionId;
    if (data.reviewId !== undefined) updateData.reviewId = data.reviewId;
    if (data.resolvedDate !== undefined) {
      updateData.resolvedDate = data.resolvedDate ? new Date(data.resolvedDate) : null;
    }

    // Update challenge
    const challenge = await prisma.challenge.update({
      where: { id },
      data: updateData,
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
        action: 'UPDATE',
        entityType: 'Challenge',
        entityId: id,
        changes: {
          before: existingChallenge,
          after: updateData,
        },
      },
    });

    return NextResponse.json({ challenge });
  } catch (error) {
    console.error('Error updating challenge:', error);
    return NextResponse.json(
      { error: 'Failed to update challenge' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/challenges/[id]
 * Delete a challenge
 */
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check permissions
    if (!hasPermission(session.user, 'challenges', 'delete')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { id } = await params;

    // Check if challenge exists
    const existingChallenge = await prisma.challenge.findUnique({
      where: { id },
    });

    if (!existingChallenge) {
      return NextResponse.json(
        { error: 'Challenge not found' },
        { status: 404 }
      );
    }

    // Delete challenge (cascade will handle related records)
    await prisma.challenge.delete({
      where: { id },
    });

    // Create audit log
    await prisma.auditLog.create({
      data: {
        userId: session.user.id,
        action: 'DELETE',
        entityType: 'Challenge',
        entityId: id,
        changes: { deleted: existingChallenge },
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting challenge:', error);
    return NextResponse.json(
      { error: 'Failed to delete challenge' },
      { status: 500 }
    );
  }
}
