/**
 * Recent Activity API
 *
 * Returns recent activity feed items.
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
    const limit = parseInt(searchParams.get('limit') || '20', 10);
    const type = searchParams.get('type'); // optional filter

    const since = subDays(new Date(), 30);

    // Fetch recent items from various entities
    const [recentVisions, recentActivities, recentReviews, recentChallenges] = await Promise.all([
      // Recent visions
      prisma.vision.findMany({
        where: { updatedAt: { gte: since } },
        orderBy: { updatedAt: 'desc' },
        take: limit,
        select: {
          id: true,
          title: true,
          status: true,
          createdAt: true,
          updatedAt: true,
          createdBy: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
            },
          },
        },
      }),

      // Recent activities
      prisma.activity.findMany({
        where: { updatedAt: { gte: since } },
        orderBy: { updatedAt: 'desc' },
        take: limit,
        select: {
          id: true,
          title: true,
          status: true,
          createdAt: true,
          updatedAt: true,
          assignedTo: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
            },
          },
        },
      }),

      // Recent reviews
      prisma.review.findMany({
        where: { updatedAt: { gte: since } },
        orderBy: { updatedAt: 'desc' },
        take: limit,
        select: {
          id: true,
          title: true,
          status: true,
          period: true,
          createdAt: true,
          updatedAt: true,
        },
      }),

      // Recent challenges
      prisma.challenge.findMany({
        where: { updatedAt: { gte: since } },
        orderBy: { updatedAt: 'desc' },
        take: limit,
        select: {
          id: true,
          title: true,
          status: true,
          severity: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
    ]);

    // Transform and combine activities
    const activities: Array<{
      id: string;
      type: 'vision' | 'activity' | 'review' | 'challenge';
      action: 'created' | 'updated' | 'completed';
      title: string;
      description?: string;
      userId?: string;
      userName?: string;
      timestamp: string;
      metadata?: Record<string, unknown>;
    }> = [];

    // Process visions
    recentVisions.forEach((v) => {
      const isNew = v.createdAt.getTime() === v.updatedAt.getTime();
      const isCompleted = v.status === 'COMPLETED';

      activities.push({
        id: v.id,
        type: 'vision',
        action: isCompleted ? 'completed' : isNew ? 'created' : 'updated',
        title: v.title,
        description: `Vision ${isNew ? 'created' : isCompleted ? 'completed' : 'updated'}`,
        userId: v.createdBy?.id,
        userName: v.createdBy ? `${v.createdBy.firstName} ${v.createdBy.lastName}` : undefined,
        timestamp: v.updatedAt.toISOString(),
        metadata: { status: v.status },
      });
    });

    // Process activities
    recentActivities.forEach((a) => {
      const isNew = a.createdAt.getTime() === a.updatedAt.getTime();
      const isCompleted = a.status === 'COMPLETED';

      activities.push({
        id: a.id,
        type: 'activity',
        action: isCompleted ? 'completed' : isNew ? 'created' : 'updated',
        title: a.title,
        description: `Activity ${isNew ? 'created' : isCompleted ? 'completed' : 'updated'}`,
        userId: a.assignedTo?.id,
        userName: a.assignedTo ? `${a.assignedTo.firstName} ${a.assignedTo.lastName}` : undefined,
        timestamp: a.updatedAt.toISOString(),
        metadata: { status: a.status },
      });
    });

    // Process reviews
    recentReviews.forEach((r) => {
      const isNew = r.createdAt.getTime() === r.updatedAt.getTime();

      activities.push({
        id: r.id,
        type: 'review',
        action: isNew ? 'created' : 'updated',
        title: r.title,
        description: `${r.period} review ${isNew ? 'created' : 'updated'}`,
        timestamp: r.updatedAt.toISOString(),
        metadata: { status: r.status, period: r.period },
      });
    });

    // Process challenges
    recentChallenges.forEach((c) => {
      const isNew = c.createdAt.getTime() === c.updatedAt.getTime();
      const isResolved = c.status === 'RESOLVED' || c.status === 'CLOSED';

      activities.push({
        id: c.id,
        type: 'challenge',
        action: isResolved ? 'completed' : isNew ? 'created' : 'updated',
        title: c.title,
        description: `${c.severity} severity challenge ${isNew ? 'identified' : isResolved ? 'resolved' : 'updated'}`,
        timestamp: c.updatedAt.toISOString(),
        metadata: { status: c.status, severity: c.severity },
      });
    });

    // Filter by type if specified
    let filteredActivities = activities;
    if (type) {
      filteredActivities = activities.filter((a) => a.type === type);
    }

    // Sort by timestamp and limit
    filteredActivities.sort((a, b) =>
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
    filteredActivities = filteredActivities.slice(0, limit);

    return NextResponse.json({
      activities: filteredActivities,
      total: filteredActivities.length,
    });
  } catch (error) {
    console.error('Error fetching recent activity:', error);
    return NextResponse.json(
      { error: 'Failed to fetch recent activity' },
      { status: 500 }
    );
  }
}
