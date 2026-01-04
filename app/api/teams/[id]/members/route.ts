/**
 * Team Members API Routes
 *
 * GET /api/teams/[id]/members - List team members
 * POST /api/teams/[id]/members - Add member to team
 */

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';
import {
  addTeamMemberSchema,
  bulkAddTeamMembersSchema,
} from '@/lib/validations/team';

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/teams/[id]/members
 * List all members of a team
 */
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id: teamId } = await params;

    // Authentication check
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Permission check
    if (!hasPermission(session.user, 'teams', 'read')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Check if team exists
    const team = await prisma.team.findUnique({
      where: { id: teamId },
    });

    if (!team) {
      return NextResponse.json({ error: 'Team not found' }, { status: 404 });
    }

    // Fetch members
    const members = await prisma.teamMember.findMany({
      where: { teamId },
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
            isActive: true,
          },
        },
      },
      orderBy: [{ role: 'asc' }, { joinedAt: 'asc' }],
    });

    return NextResponse.json({ members });
  } catch (error) {
    console.error('Error fetching team members:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/teams/[id]/members
 * Add member(s) to a team
 */
export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const { id: teamId } = await params;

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

    // Check if team exists
    const team = await prisma.team.findUnique({
      where: { id: teamId },
    });

    if (!team) {
      return NextResponse.json({ error: 'Team not found' }, { status: 404 });
    }

    // Parse request body
    const body = await request.json();

    // Check if it's a bulk add or single add
    const isBulk = Array.isArray(body.members);

    if (isBulk) {
      // Bulk add members
      const validatedData = bulkAddTeamMembersSchema.parse(body);

      // Verify all users exist
      const userIds = validatedData.members.map((m) => m.userId);
      const users = await prisma.user.findMany({
        where: { id: { in: userIds } },
        select: { id: true },
      });

      const foundUserIds = new Set(users.map((u) => u.id));
      const missingUserIds = userIds.filter((id) => !foundUserIds.has(id));

      if (missingUserIds.length > 0) {
        return NextResponse.json(
          { error: `Users not found: ${missingUserIds.join(', ')}` },
          { status: 400 }
        );
      }

      // Check for existing members
      const existingMembers = await prisma.teamMember.findMany({
        where: {
          teamId,
          userId: { in: userIds },
        },
        select: { userId: true },
      });

      const existingUserIds = new Set(existingMembers.map((m) => m.userId));
      const newMembers = validatedData.members.filter(
        (m) => !existingUserIds.has(m.userId)
      );

      if (newMembers.length === 0) {
        return NextResponse.json(
          { error: 'All specified users are already team members' },
          { status: 400 }
        );
      }

      // Add members in a transaction
      const result = await prisma.$transaction(async (tx) => {
        const createdMembers = await tx.teamMember.createMany({
          data: newMembers.map((m) => ({
            teamId,
            userId: m.userId,
            role: m.role,
          })),
        });

        // Create audit log
        await tx.auditLog.create({
          data: {
            userId: session.user.id,
            action: 'CREATE',
            entityType: 'TeamMember',
            entityId: teamId,
            changes: {
              addedMembers: newMembers.map((m) => m.userId),
              skippedExisting: Array.from(existingUserIds),
            },
          },
        });

        return createdMembers;
      });

      return NextResponse.json(
        {
          message: `Added ${result.count} member(s) to team`,
          added: newMembers.length,
          skipped: existingUserIds.size,
        },
        { status: 201 }
      );
    } else {
      // Single add
      const validatedData = addTeamMemberSchema.parse(body);

      // Verify user exists
      const user = await prisma.user.findUnique({
        where: { id: validatedData.userId },
      });

      if (!user) {
        return NextResponse.json({ error: 'User not found' }, { status: 400 });
      }

      // Check if already a member
      const existingMember = await prisma.teamMember.findUnique({
        where: {
          teamId_userId: {
            teamId,
            userId: validatedData.userId,
          },
        },
      });

      if (existingMember) {
        return NextResponse.json(
          { error: 'User is already a member of this team' },
          { status: 400 }
        );
      }

      // Add member in a transaction
      const member = await prisma.$transaction(async (tx) => {
        const newMember = await tx.teamMember.create({
          data: {
            teamId,
            userId: validatedData.userId,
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
            action: 'CREATE',
            entityType: 'TeamMember',
            entityId: newMember.id,
            changes: {
              teamId,
              userId: validatedData.userId,
              role: validatedData.role,
            },
          },
        });

        // Create notification for the user
        await tx.notification.create({
          data: {
            userId: validatedData.userId,
            type: 'ASSIGNMENT',
            title: 'Added to Team',
            message: `You have been added to the team "${team.name}" as a ${validatedData.role.toLowerCase()}.`,
            actionUrl: `/teams/${teamId}`,
          },
        });

        return newMember;
      });

      return NextResponse.json({ member }, { status: 201 });
    }
  } catch (error) {
    console.error('Error adding team member:', error);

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
