/**
 * Analytics Progress API
 *
 * Returns progress data for visions and milestones over time.
 */

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { subDays, format, startOfDay, eachDayOfInterval, eachWeekOfInterval, eachMonthOfInterval } from 'date-fns';

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const visionId = searchParams.get('visionId');
    const period = searchParams.get('period') || '30d';

    // Calculate date range
    let startDate: Date;
    let intervalFn: (interval: { start: Date; end: Date }) => Date[];
    let dateFormat: string;

    switch (period) {
      case '7d':
        startDate = subDays(new Date(), 7);
        intervalFn = eachDayOfInterval;
        dateFormat = 'MMM d';
        break;
      case '90d':
        startDate = subDays(new Date(), 90);
        intervalFn = eachWeekOfInterval;
        dateFormat = 'MMM d';
        break;
      case '1y':
        startDate = subDays(new Date(), 365);
        intervalFn = eachMonthOfInterval;
        dateFormat = 'MMM yyyy';
        break;
      default: // 30d
        startDate = subDays(new Date(), 30);
        intervalFn = eachDayOfInterval;
        dateFormat = 'MMM d';
    }

    const endDate = new Date();

    // Generate date intervals
    const intervals = intervalFn({ start: startDate, end: endDate });

    // Fetch activities with their completion dates
    const where: Record<string, unknown> = {
      status: 'COMPLETED',
      updatedAt: {
        gte: startDate,
        lte: endDate,
      },
    };

    if (visionId) {
      where.visionId = visionId;
    }

    const completedActivities = await prisma.activity.findMany({
      where,
      select: {
        id: true,
        updatedAt: true,
      },
      orderBy: { updatedAt: 'asc' },
    });

    // Fetch all activities count for progress calculation
    const totalCount = await prisma.activity.count({
      where: visionId ? { visionId } : {},
    });

    // Calculate cumulative progress for each interval
    let cumulativeCompleted = 0;
    const progressData = intervals.map((date) => {
      const dateStart = startOfDay(date);
      const dateEnd = new Date(dateStart);
      dateEnd.setHours(23, 59, 59, 999);

      // Count activities completed up to this date
      const completedByDate = completedActivities.filter(
        (a) => new Date(a.updatedAt) <= dateEnd
      ).length;

      cumulativeCompleted = completedByDate;
      const progress = totalCount > 0 ? Math.round((cumulativeCompleted / totalCount) * 100) : 0;

      return {
        date: format(date, dateFormat),
        progress,
        completed: cumulativeCompleted,
        total: totalCount,
      };
    });

    // Calculate overall progress
    const overallProgress = totalCount > 0
      ? Math.round((completedActivities.length / totalCount) * 100)
      : 0;

    return NextResponse.json({
      data: progressData,
      summary: {
        totalActivities: totalCount,
        completedActivities: completedActivities.length,
        overallProgress,
        period,
      },
    });
  } catch (error) {
    console.error('Error fetching progress data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch progress data' },
      { status: 500 }
    );
  }
}
