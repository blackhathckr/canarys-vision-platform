/**
 * Team Member Detail API Routes
 *
 * PATCH /api/teams/[id]/members/[userId] - Update member role
 * DELETE /api/teams/[id]/members/[userId] - Remove member from team
 */

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';
import { updateTeamMemberSchema } from '@/lib/validations/team';

interface RouteParams {
  params: Promise<{ id: string; userId: string }>;
}

/**
 * PATCH /api/teams/[id]/members/[userId]
 * Update a team member's role
 */
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const { id: teamId, userId } = await params;

    // Authentication check
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Permission check
    if (!hasPermission(session.user, 'teams', 'update')) {
      return NextResponse.json(
        { error: 'You do not have permission to manage team members' },
        { status: 403 }
      );
    }

    // Check if membership exists
    const existingMember = await prisma.teamMember.findUnique({
      where: {
        teamId_userId: {
          teamId,
          userId,
        },
      },
      include: {
        team: { select: { name: true } },
        user: { select: { firstName: true, lastName: true } },
      },
    });

    if (!existingMember) {
      return NextResponse.json(
        { error: 'Team member not found' },
        { status: 404 }
      );
    }

    // Parse and validate request body
    const body = await request.json();
    const validatedData = updateTeamMemberSchema.parse(body);

    // Update member in a transaction
    const member = await prisma.$transaction(async (tx) => {
      const updatedMember = await tx.teamMember.update({
        where: {
          teamId_userId: {
            teamId,
            userId,
          },
        },
        data: {
          role: validatedData.role,
        },
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              avatar: true,
              role: true,
            },
          },
        },
      });

      // Create audit log
      await tx.auditLog.create({
        data: {
          userId: session.user.id,
          action: 'UPDATE',
          entityType: 'TeamMember',
          entityId: existingMember.id,
          changes: {
            before: { role: existingMember.role },
            after: { role: validatedData.role },
          },
        },
      });

      // Notify user of role change
      if (existingMember.role !== validatedData.role) {
        await tx.notification.create({
          data: {
            userId,
            type: 'ASSIGNMENT',
            title: 'Team Role Updated',
            message: `Your role in "${existingMember.team.name}" has been changed to ${validatedData.role.toLowerCase()}.`,
            actionUrl: `/teams/${teamId}`,
          },
        });
      }

      return updatedMember;
    });

    return NextResponse.json({ member });
  } catch (error) {
    console.error('Error updating team member:', error);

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

/**
 * DELETE /api/teams/[id]/members/[userId]
 * Remove a member from a team
 */
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const { id: teamId, userId } = await params;

    // Authentication check
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Permission check
    if (!hasPermission(session.user, 'teams', 'update')) {
      return NextResponse.json(
        { error: 'You do not have permission to manage team members' },
        { status: 403 }
      );
    }

    // Check if membership exists
    const existingMember = await prisma.teamMember.findUnique({
      where: {
        teamId_userId: {
          teamId,
          userId,
        },
      },
      include: {
        team: { select: { name: true } },
        user: { select: { firstName: true, lastName: true } },
      },
    });

    if (!existingMember) {
      return NextResponse.json(
        { error: 'Team member not found' },
        { status: 404 }
      );
    }

    // Delete member in a transaction
    await prisma.$transaction(async (tx) => {
      // Create audit log before deletion
      await tx.auditLog.create({
        data: {
          userId: session.user.id,
          action: 'DELETE',
          entityType: 'TeamMember',
          entityId: existingMember.id,
          changes: {
            removed: {
              userId,
              teamId,
              role: existingMember.role,
              userName: `${existingMember.user.firstName} ${existingMember.user.lastName}`,
            },
          },
        },
      });

      // Notify user of removal
      await tx.notification.create({
        data: {
          userId,
          type: 'ASSIGNMENT',
          title: 'Removed from Team',
          message: `You have been removed from the team "${existingMember.team.name}".`,
        },
      });

      // Delete the membership
      await tx.teamMember.delete({
        where: {
          teamId_userId: {
            teamId,
            userId,
          },
        },
      });
    });

    return NextResponse.json({ message: 'Member removed from team' });
  } catch (error) {
    console.error('Error removing team member:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
