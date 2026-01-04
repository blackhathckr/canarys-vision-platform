/**
 * Vision Roadmap API
 *
 * GET /api/visions/[id]/roadmap - Get roadmap data for a vision
 */

import { NextRequest, NextResponse } from 'next/server';

import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';

interface RouteContext {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/visions/[id]/roadmap
 * Returns comprehensive roadmap data including milestones, activities, and progress.
 */
export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!hasPermission(session.user, 'visions', 'read')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { id: visionId } = await context.params;

    // Fetch vision with milestones and activities
    const vision = await prisma.vision.findUnique({
      where: { id: visionId },
      select: {
        id: true,
        title: true,
        description: true,
        startYear: true,
        endYear: true,
        status: true,
        progress: true,
        milestones: {
          orderBy: { order: 'asc' },
          select: {
            id: true,
            year: true,
            label: true,
            title: true,
            description: true,
            targetDate: true,
            status: true,
            progress: true,
            order: true,
            activities: {
              select: {
                id: true,
                title: true,
                status: true,
                priority: true,
                progress: true,
                startDate: true,
                endDate: true,
                assignedTo: {
                  select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    avatar: true,
                  },
                },
                team: {
                  select: {
                    id: true,
                    name: true,
                    color: true,
                  },
                },
              },
              orderBy: { createdAt: 'asc' },
            },
            _count: {
              select: {
                activities: true,
                reviews: true,
              },
            },
          },
        },
        items: {
          orderBy: { order: 'asc' },
          select: {
            id: true,
            title: true,
            description: true,
            order: true,
            progress: true,
            _count: {
              select: { activities: true },
            },
          },
        },
        teams: {
          select: {
            id: true,
            name: true,
            color: true,
            _count: {
              select: { members: true },
            },
          },
        },
        _count: {
          select: {
            milestones: true,
            activities: true,
            teams: true,
          },
        },
      },
    });

    if (!vision) {
      return NextResponse.json({ error: 'Vision not found' }, { status: 404 });
    }

    // Calculate milestone statistics
    const milestoneStats = vision.milestones.map((milestone) => {
      const activities = milestone.activities;
      const totalActivities = activities.length;
      const completedActivities = activities.filter(
        (a) => a.status === 'COMPLETED'
      ).length;
      const inProgressActivities = activities.filter(
        (a) => a.status === 'IN_PROGRESS'
      ).length;

      // Calculate actual progress from activities if available
      const calculatedProgress =
        totalActivities > 0
          ? activities.reduce((sum, a) => sum + a.progress, 0) / totalActivities
          : milestone.progress;

      return {
        ...milestone,
        targetDate: milestone.targetDate?.toISOString() || null,
        activities: milestone.activities.map((a) => ({
          ...a,
          startDate: a.startDate?.toISOString() || null,
          endDate: a.endDate?.toISOString() || null,
        })),
        stats: {
          totalActivities,
          completedActivities,
          inProgressActivities,
          notStartedActivities:
            totalActivities - completedActivities - inProgressActivities,
          calculatedProgress: Math.round(calculatedProgress),
        },
      };
    });

    // Calculate overall vision progress
    const overallStats = {
      totalMilestones: vision.milestones.length,
      completedMilestones: vision.milestones.filter(
        (m) => m.status === 'COMPLETED'
      ).length,
      inProgressMilestones: vision.milestones.filter(
        (m) => m.status === 'IN_PROGRESS'
      ).length,
      totalActivities: vision._count.activities,
      yearSpan: vision.endYear - vision.startYear + 1,
    };

    // Generate timeline data
    const timeline = [];
    for (let year = vision.startYear; year <= vision.endYear; year++) {
      const yearMilestones = milestoneStats.filter((m) => m.year === year);
      timeline.push({
        year,
        label: `Y${year - vision.startYear + 1}`,
        milestones: yearMilestones,
        hasActivities: yearMilestones.some((m) => m.activities.length > 0),
      });
    }

    return NextResponse.json({
      vision: {
        id: vision.id,
        title: vision.title,
        description: vision.description,
        startYear: vision.startYear,
        endYear: vision.endYear,
        status: vision.status,
        progress: vision.progress,
      },
      milestones: milestoneStats,
      items: vision.items,
      teams: vision.teams,
      timeline,
      stats: overallStats,
    });
  } catch (error) {
    console.error('Error fetching roadmap:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
