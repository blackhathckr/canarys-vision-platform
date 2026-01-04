/**
 * Team Performance API
 *
 * GET /api/teams/[id]/performance - Get team performance metrics
 */

import { NextRequest, NextResponse } from 'next/server';

import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';

interface RouteContext {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/teams/[id]/performance
 * Returns performance metrics for a specific team.
 */
export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!hasPermission(session.user, 'teams', 'read')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { id: teamId } = await context.params;

    // Verify team exists
    const team = await prisma.team.findUnique({
      where: { id: teamId },
      select: { id: true },
    });

    if (!team) {
      return NextResponse.json({ error: 'Team not found' }, { status: 404 });
    }

    // Get activity statistics
    const activities = await prisma.activity.findMany({
      where: { teamId },
      select: {
        id: true,
        title: true,
        status: true,
        endDate: true,
        updatedAt: true,
        assignedToId: true,
        assignedTo: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatar: true,
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    const now = new Date();

    // Calculate basic stats
    const totalActivities = activities.length;
    const completedActivities = activities.filter(
      (a) => a.status === 'COMPLETED'
    ).length;
    const inProgressActivities = activities.filter(
      (a) => a.status === 'IN_PROGRESS'
    ).length;
    const notStartedActivities = activities.filter(
      (a) => a.status === 'NOT_STARTED'
    ).length;
    const overdue = activities.filter(
      (a) =>
        a.status !== 'COMPLETED' &&
        a.endDate &&
        new Date(a.endDate) < now
    ).length;

    // Calculate completion rate
    const completionRate =
      totalActivities > 0 ? (completedActivities / totalActivities) * 100 : 0;

    // Calculate trend (compare last 30 days to previous 30 days)
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

    // Use updatedAt as proxy for completion date when status is COMPLETED
    const recentCompletions = activities.filter(
      (a) =>
        a.status === 'COMPLETED' &&
        a.updatedAt &&
        new Date(a.updatedAt) >= thirtyDaysAgo
    ).length;

    const previousCompletions = activities.filter(
      (a) =>
        a.status === 'COMPLETED' &&
        a.updatedAt &&
        new Date(a.updatedAt) >= sixtyDaysAgo &&
        new Date(a.updatedAt) < thirtyDaysAgo
    ).length;

    let trend: 'up' | 'down' | 'stable' = 'stable';
    let trendValue = 0;

    if (previousCompletions > 0) {
      const change =
        ((recentCompletions - previousCompletions) / previousCompletions) * 100;
      if (change > 5) {
        trend = 'up';
        trendValue = Math.round(change);
      } else if (change < -5) {
        trend = 'down';
        trendValue = Math.abs(Math.round(change));
      }
    } else if (recentCompletions > 0) {
      trend = 'up';
      trendValue = 100;
    }

    // Calculate member contributions
    const memberMap = new Map<
      string,
      {
        userId: string;
        firstName: string;
        lastName: string;
        avatar: string | null;
        activitiesCompleted: number;
        activitiesAssigned: number;
      }
    >();

    activities.forEach((activity) => {
      if (activity.assignedTo) {
        const key = activity.assignedTo.id;
        const existing = memberMap.get(key);

        if (existing) {
          existing.activitiesAssigned++;
          if (activity.status === 'COMPLETED') {
            existing.activitiesCompleted++;
          }
        } else {
          memberMap.set(key, {
            userId: activity.assignedTo.id,
            firstName: activity.assignedTo.firstName,
            lastName: activity.assignedTo.lastName,
            avatar: activity.assignedTo.avatar,
            activitiesAssigned: 1,
            activitiesCompleted: activity.status === 'COMPLETED' ? 1 : 0,
          });
        }
      }
    });

    const memberContributions = Array.from(memberMap.values())
      .sort((a, b) => b.activitiesCompleted - a.activitiesCompleted)
      .slice(0, 10);

    // Get recent activities
    const recentActivities = activities
      .slice(0, 5)
      .map((a) => ({
        id: a.id,
        title: a.title,
        status: a.status,
        updatedAt: a.updatedAt.toISOString(),
      }));

    return NextResponse.json({
      totalActivities,
      completedActivities,
      inProgressActivities,
      notStartedActivities,
      overdue,
      completionRate,
      trend,
      trendValue,
      memberContributions,
      recentActivities,
    });
  } catch (error) {
    console.error('Error fetching team performance:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
