/**
 * Challenges Bulk Operations API
 *
 * Handles bulk operations on challenges (status update, etc.)
 */

import { NextRequest, NextResponse } from 'next/server';

import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';
import { bulkStatusUpdateSchema } from '@/lib/validations/challenge';

/**
 * PATCH /api/challenges/bulk
 * Bulk update challenge statuses
 */
export async function PATCH(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check permissions
    if (!hasPermission(session.user, 'challenges', 'update')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Parse and validate request body
    const body = await request.json();
    const validationResult = bulkStatusUpdateSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validationResult.error.errors },
        { status: 400 }
      );
    }

    const { challengeIds, status } = validationResult.data;

    // Update data
    const updateData: Record<string, unknown> = { status };

    // Set resolved date when status is RESOLVED or CLOSED
    if (status === 'RESOLVED' || status === 'CLOSED') {
      updateData.resolvedDate = new Date();
    }

    // Bulk update challenges
    const result = await prisma.challenge.updateMany({
      where: {
        id: { in: challengeIds },
      },
      data: updateData,
    });

    // Create audit log
    await prisma.auditLog.create({
      data: {
        userId: session.user.id,
        action: 'UPDATE',
        entityType: 'Challenge',
        entityId: challengeIds.join(','),
        changes: {
          bulkUpdate: true,
          challengeIds,
          status,
        },
      },
    });

    return NextResponse.json({
      success: true,
      updated: result.count,
    });
  } catch (error) {
    console.error('Error bulk updating challenges:', error);
    return NextResponse.json(
      { error: 'Failed to update challenges' },
      { status: 500 }
    );
  }
}
