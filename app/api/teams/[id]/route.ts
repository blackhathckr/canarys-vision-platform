/**
 * Team Detail API Routes
 *
 * GET /api/teams/[id] - Get team details with members and hierarchy
 * PATCH /api/teams/[id] - Update team
 * DELETE /api/teams/[id] - Delete team
 */

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';
import { updateTeamSchema } from '@/lib/validations/team';

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/teams/[id]
 * Get team details with members, sub-teams, and statistics
 */
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;

    // Authentication check
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Permission check
    if (!hasPermission(session.user, 'teams', 'read')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Fetch team with related data
    const team = await prisma.team.findUnique({
      where: { id },
      include: {
        vision: {
          select: {
            id: true,
            title: true,
            status: true,
            progress: true,
          },
        },
        parent: {
          select: {
            id: true,
            name: true,
            color: true,
          },
        },
        subTeams: {
          select: {
            id: true,
            name: true,
            description: true,
            color: true,
            _count: {
              select: { members: true },
            },
          },
        },
        members: {
          select: {
            id: true,
            role: true,
            joinedAt: true,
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
          orderBy: [
            { role: 'asc' },
            { joinedAt: 'asc' },
          ],
        },
        _count: {
          select: {
            members: true,
            subTeams: true,
            activities: true,
            reviews: true,
          },
        },
      },
    });

    if (!team) {
      return NextResponse.json({ error: 'Team not found' }, { status: 404 });
    }

    // Get activity statistics for the team
    const activityStats = await prisma.activity.groupBy({
      by: ['status'],
      where: { teamId: id },
      _count: { status: true },
    });

    const stats = {
      totalActivities: team._count.activities,
      completedActivities:
        activityStats.find((s) => s.status === 'COMPLETED')?._count?.status || 0,
      inProgressActivities:
        activityStats.find((s) => s.status === 'IN_PROGRESS')?._count?.status || 0,
      notStartedActivities:
        activityStats.find((s) => s.status === 'NOT_STARTED')?._count?.status || 0,
    };

    return NextResponse.json({ team, stats });
  } catch (error) {
    console.error('Error fetching team:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/teams/[id]
 * Update team details
 */
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;

    // Authentication check
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Permission check
    if (!hasPermission(session.user, 'teams', 'update')) {
      return NextResponse.json(
        { error: 'You do not have permission to update teams' },
        { status: 403 }
      );
    }

    // Check if team exists
    const existingTeam = await prisma.team.findUnique({
      where: { id },
    });

    if (!existingTeam) {
      return NextResponse.json({ error: 'Team not found' }, { status: 404 });
    }

    // Parse and validate request body
    const body = await request.json();
    const validatedData = updateTeamSchema.parse(body);

    // Prevent circular hierarchy - team can't be its own parent
    if (validatedData.parentId === id) {
      return NextResponse.json(
        { error: 'A team cannot be its own parent' },
        { status: 400 }
      );
    }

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

      // Check for circular reference - parent can't be a descendant
      const isDescendant = await checkIsDescendant(id, validatedData.parentId);
      if (isDescendant) {
        return NextResponse.json(
          { error: 'Cannot set a descendant team as parent (circular reference)' },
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

    // Update team in a transaction
    const team = await prisma.$transaction(async (tx) => {
      const updatedTeam = await tx.team.update({
        where: { id },
        data: {
          ...(validatedData.name && { name: validatedData.name }),
          ...(validatedData.description !== undefined && {
            description: validatedData.description,
          }),
          ...(validatedData.color !== undefined && { color: validatedData.color }),
          ...(validatedData.visionId !== undefined && {
            visionId: validatedData.visionId,
          }),
          ...(validatedData.parentId !== undefined && {
            parentId: validatedData.parentId,
          }),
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
          action: 'UPDATE',
          entityType: 'Team',
          entityId: id,
          changes: {
            before: {
              name: existingTeam.name,
              description: existingTeam.description,
              visionId: existingTeam.visionId,
              parentId: existingTeam.parentId,
            },
            after: validatedData,
          },
        },
      });

      return updatedTeam;
    });

    return NextResponse.json({ team });
  } catch (error) {
    console.error('Error updating team:', error);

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
 * DELETE /api/teams/[id]
 * Delete a team and optionally reassign sub-teams
 */
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;

    // Authentication check
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Permission check
    if (!hasPermission(session.user, 'teams', 'delete')) {
      return NextResponse.json(
        { error: 'You do not have permission to delete teams' },
        { status: 403 }
      );
    }

    // Check if team exists
    const existingTeam = await prisma.team.findUnique({
      where: { id },
      include: {
        subTeams: true,
        members: true,
      },
    });

    if (!existingTeam) {
      return NextResponse.json({ error: 'Team not found' }, { status: 404 });
    }

    // Get query params for handling sub-teams
    const { searchParams } = new URL(request.url);
    const reassignTo = searchParams.get('reassignTo');

    // Delete team in a transaction
    await prisma.$transaction(async (tx) => {
      // If team has sub-teams, reassign them to parent or specified team
      if (existingTeam.subTeams.length > 0) {
        const newParentId = reassignTo || existingTeam.parentId;

        await tx.team.updateMany({
          where: { parentId: id },
          data: { parentId: newParentId },
        });
      }

      // Create audit log before deletion
      await tx.auditLog.create({
        data: {
          userId: session.user.id,
          action: 'DELETE',
          entityType: 'Team',
          entityId: id,
          changes: {
            deleted: {
              name: existingTeam.name,
              memberCount: existingTeam.members.length,
              subTeamCount: existingTeam.subTeams.length,
            },
          },
        },
      });

      // Delete the team (cascade will handle members)
      await tx.team.delete({
        where: { id },
      });
    });

    return NextResponse.json({ message: 'Team deleted successfully' });
  } catch (error) {
    console.error('Error deleting team:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * Helper: Check if targetId is a descendant of teamId
 */
async function checkIsDescendant(
  teamId: string,
  targetId: string
): Promise<boolean> {
  const subTeams = await prisma.team.findMany({
    where: { parentId: teamId },
    select: { id: true },
  });

  for (const subTeam of subTeams) {
    if (subTeam.id === targetId) {
      return true;
    }

    const isDescendant = await checkIsDescendant(subTeam.id, targetId);
    if (isDescendant) {
      return true;
    }
  }

  return false;
}
