/**
 * Team Velocity API
 *
 * Returns velocity metrics for teams.
 */

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { subDays } from 'date-fns';

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || '30d';

    // Calculate date range
    let daysBack: number;
    switch (period) {
      case '7d':
        daysBack = 7;
        break;
      case '90d':
        daysBack = 90;
        break;
      case '1y':
        daysBack = 365;
        break;
      default:
        daysBack = 30;
    }

    const startDate = subDays(new Date(), daysBack);
    const previousStartDate = subDays(startDate, daysBack);

    // Fetch teams with their activities
    const teams = await prisma.team.findMany({
      select: {
        id: true,
        name: true,
        activities: {
          select: {
            id: true,
            status: true,
            updatedAt: true,
          },
        },
      },
    });

    // Calculate velocity for each team
    const velocityData = teams.map((team) => {
      const totalActivities = team.activities.length;

      // Current period completed
      const currentCompleted = team.activities.filter(
        (a) =>
          a.status === 'COMPLETED' &&
          new Date(a.updatedAt) >= startDate
      ).length;

      // Previous period completed (for trend)
      const previousCompleted = team.activities.filter(
        (a) =>
          a.status === 'COMPLETED' &&
          new Date(a.updatedAt) >= previousStartDate &&
          new Date(a.updatedAt) < startDate
      ).length;

      // Total completed
      const totalCompleted = team.activities.filter(
        (a) => a.status === 'COMPLETED'
      ).length;

      // Velocity: activities completed per week
      const weeksInPeriod = daysBack / 7;
      const velocity = Math.round((currentCompleted / weeksInPeriod) * 10) / 10;

      // Trend
      let trend: 'up' | 'down' | 'stable' = 'stable';
      if (currentCompleted > previousCompleted * 1.1) {
        trend = 'up';
      } else if (currentCompleted < previousCompleted * 0.9) {
        trend = 'down';
      }

      return {
        teamId: team.id,
        teamName: team.name,
        totalActivities,
        completedActivities: totalCompleted,
        currentPeriodCompleted: currentCompleted,
        velocity,
        trend,
        completionRate: totalActivities > 0
          ? Math.round((totalCompleted / totalActivities) * 100)
          : 0,
      };
    });

    // Sort by velocity (highest first)
    velocityData.sort((a, b) => b.velocity - a.velocity);

    // Calculate averages
    const avgVelocity = velocityData.length > 0
      ? Math.round(
          (velocityData.reduce((sum, t) => sum + t.velocity, 0) / velocityData.length) * 10
        ) / 10
      : 0;

    const avgCompletionRate = velocityData.length > 0
      ? Math.round(
          velocityData.reduce((sum, t) => sum + t.completionRate, 0) / velocityData.length
        )
      : 0;

    return NextResponse.json({
      teams: velocityData,
      summary: {
        totalTeams: teams.length,
        avgVelocity,
        avgCompletionRate,
        period,
      },
    });
  } catch (error) {
    console.error('Error fetching team velocity:', error);
    return NextResponse.json(
      { error: 'Failed to fetch team velocity' },
      { status: 500 }
    );
  }
}
