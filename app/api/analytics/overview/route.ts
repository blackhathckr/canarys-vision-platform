/**
 * Analytics Overview API
 *
 * Returns high-level statistics for the dashboard.
 */

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch all counts in parallel
    const [
      visionStats,
      teamCount,
      memberCount,
      activityStats,
      challengeStats,
      reviewStats,
    ] = await Promise.all([
      // Vision statistics
      prisma.vision.groupBy({
        by: ['status'],
        _count: { id: true },
      }),

      // Team count
      prisma.team.count(),

      // Member count (unique users in teams)
      prisma.teamMember.groupBy({
        by: ['userId'],
        _count: { userId: true },
      }),

      // Activity statistics
      prisma.activity.groupBy({
        by: ['status'],
        _count: { id: true },
      }),

      // Challenge statistics
      prisma.challenge.groupBy({
        by: ['status'],
        _count: { id: true },
      }),

      // Review statistics
      prisma.review.groupBy({
        by: ['status'],
        _count: { id: true },
      }),
    ]);

    // Process vision stats
    const totalVisions = visionStats.reduce((sum, v) => sum + v._count.id, 0);
    const activeVisions = visionStats.find((v) => v.status === 'ACTIVE')?._count.id || 0;
    const completedVisions = visionStats.find((v) => v.status === 'COMPLETED')?._count.id || 0;

    // Process activity stats
    const totalActivities = activityStats.reduce((sum, a) => sum + a._count.id, 0);
    const completedActivities = activityStats.find((a) => a.status === 'COMPLETED')?._count.id || 0;
    const inProgressActivities = activityStats.find((a) => a.status === 'IN_PROGRESS')?._count.id || 0;

    // Process challenge stats
    const totalChallenges = challengeStats.reduce((sum, c) => sum + c._count.id, 0);
    const openChallenges = challengeStats.find((c) => c.status === 'OPEN')?._count.id || 0;
    const resolvedChallenges = (
      (challengeStats.find((c) => c.status === 'RESOLVED')?._count.id || 0) +
      (challengeStats.find((c) => c.status === 'CLOSED')?._count.id || 0)
    );

    // Process review stats
    const totalReviews = reviewStats.reduce((sum, r) => sum + r._count.id, 0);
    const pendingReviews = (
      (reviewStats.find((r) => r.status === 'DRAFT')?._count.id || 0) +
      (reviewStats.find((r) => r.status === 'IN_REVIEW')?._count.id || 0)
    );

    const overview = {
      totalVisions,
      activeVisions,
      completedVisions,
      totalTeams: teamCount,
      totalMembers: memberCount.length,
      totalActivities,
      completedActivities,
      inProgressActivities,
      totalChallenges,
      openChallenges,
      resolvedChallenges,
      totalReviews,
      pendingReviews,
    };

    return NextResponse.json(overview);
  } catch (error) {
    console.error('Error fetching analytics overview:', error);
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    );
  }
}
