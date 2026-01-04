/**
 * Analytics Trends API
 *
 * Returns trend data for activities, challenges, and reviews.
 */

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { subDays, format, startOfWeek, endOfWeek, eachWeekOfInterval, startOfMonth, endOfMonth, eachMonthOfInterval } from 'date-fns';

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || '30d';
    const type = searchParams.get('type') || 'activities'; // activities, challenges, reviews

    // Calculate date range
    let startDate: Date;
    let intervalFn: (interval: { start: Date; end: Date }) => Date[];
    let getIntervalStart: (date: Date) => Date;
    let getIntervalEnd: (date: Date) => Date;
    let dateFormat: string;

    switch (period) {
      case '90d':
        startDate = subDays(new Date(), 90);
        intervalFn = eachWeekOfInterval;
        getIntervalStart = startOfWeek;
        getIntervalEnd = endOfWeek;
        dateFormat = 'MMM d';
        break;
      case '1y':
        startDate = subDays(new Date(), 365);
        intervalFn = eachMonthOfInterval;
        getIntervalStart = startOfMonth;
        getIntervalEnd = endOfMonth;
        dateFormat = 'MMM yyyy';
        break;
      default: // 30d
        startDate = subDays(new Date(), 30);
        intervalFn = eachWeekOfInterval;
        getIntervalStart = startOfWeek;
        getIntervalEnd = endOfWeek;
        dateFormat = 'MMM d';
    }

    const endDate = new Date();
    const intervals = intervalFn({ start: startDate, end: endDate });

    // Fetch data based on type
    let trendData;

    if (type === 'activities') {
      const activities = await prisma.activity.findMany({
        where: {
          createdAt: { gte: startDate, lte: endDate },
        },
        select: {
          id: true,
          status: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      trendData = intervals.map((date) => {
        const intervalStart = getIntervalStart(date);
        const intervalEnd = getIntervalEnd(date);

        const added = activities.filter(
          (a) => new Date(a.createdAt) >= intervalStart && new Date(a.createdAt) <= intervalEnd
        ).length;

        const completed = activities.filter(
          (a) =>
            a.status === 'COMPLETED' &&
            new Date(a.updatedAt) >= intervalStart &&
            new Date(a.updatedAt) <= intervalEnd
        ).length;

        const inProgress = activities.filter(
          (a) =>
            a.status === 'IN_PROGRESS' &&
            new Date(a.createdAt) <= intervalEnd
        ).length;

        return {
          period: format(date, dateFormat),
          added,
          completed,
          inProgress,
        };
      });
    } else if (type === 'challenges') {
      const challenges = await prisma.challenge.findMany({
        where: {
          createdAt: { gte: startDate, lte: endDate },
        },
        select: {
          id: true,
          status: true,
          severity: true,
          createdAt: true,
          resolvedDate: true,
        },
      });

      trendData = intervals.map((date) => {
        const intervalStart = getIntervalStart(date);
        const intervalEnd = getIntervalEnd(date);

        const added = challenges.filter(
          (c) => new Date(c.createdAt) >= intervalStart && new Date(c.createdAt) <= intervalEnd
        ).length;

        const resolved = challenges.filter(
          (c) =>
            c.resolvedDate &&
            new Date(c.resolvedDate) >= intervalStart &&
            new Date(c.resolvedDate) <= intervalEnd
        ).length;

        const critical = challenges.filter(
          (c) =>
            c.severity === 'CRITICAL' &&
            new Date(c.createdAt) >= intervalStart &&
            new Date(c.createdAt) <= intervalEnd
        ).length;

        return {
          period: format(date, dateFormat),
          added,
          resolved,
          critical,
        };
      });
    } else {
      // reviews
      const reviews = await prisma.review.findMany({
        where: {
          createdAt: { gte: startDate, lte: endDate },
        },
        select: {
          id: true,
          status: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      trendData = intervals.map((date) => {
        const intervalStart = getIntervalStart(date);
        const intervalEnd = getIntervalEnd(date);

        const added = reviews.filter(
          (r) => new Date(r.createdAt) >= intervalStart && new Date(r.createdAt) <= intervalEnd
        ).length;

        const published = reviews.filter(
          (r) =>
            r.status === 'PUBLISHED' &&
            new Date(r.updatedAt) >= intervalStart &&
            new Date(r.updatedAt) <= intervalEnd
        ).length;

        return {
          period: format(date, dateFormat),
          added,
          published,
        };
      });
    }

    return NextResponse.json({
      type,
      period,
      data: trendData,
    });
  } catch (error) {
    console.error('Error fetching trends data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch trends data' },
      { status: 500 }
    );
  }
}
