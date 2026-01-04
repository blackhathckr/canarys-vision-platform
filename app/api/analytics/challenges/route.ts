/**
 * Challenge Analytics API
 *
 * Returns challenge distribution and statistics.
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
    const visionId = searchParams.get('visionId');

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
      case 'all':
        daysBack = 0;
        break;
      default:
        daysBack = 30;
    }

    const startDate = daysBack > 0 ? subDays(new Date(), daysBack) : undefined;

    // Build where clause
    const where: Record<string, unknown> = {};
    if (startDate) {
      where.createdAt = { gte: startDate };
    }
    if (visionId) {
      where.visionId = visionId;
    }

    // Fetch challenges
    const challenges = await prisma.challenge.findMany({
      where,
      select: {
        id: true,
        severity: true,
        status: true,
        createdAt: true,
        resolvedDate: true,
      },
    });

    const total = challenges.length;

    // Distribution by severity
    const severityCounts = {
      LOW: 0,
      MEDIUM: 0,
      HIGH: 0,
      CRITICAL: 0,
    };

    challenges.forEach((c) => {
      severityCounts[c.severity as keyof typeof severityCounts]++;
    });

    const bySeverity = Object.entries(severityCounts).map(([severity, count]) => ({
      severity,
      count,
      percentage: total > 0 ? Math.round((count / total) * 100) : 0,
    }));

    // Distribution by status
    const statusCounts = {
      OPEN: 0,
      IN_PROGRESS: 0,
      RESOLVED: 0,
      CLOSED: 0,
      DEFERRED: 0,
    };

    challenges.forEach((c) => {
      statusCounts[c.status as keyof typeof statusCounts]++;
    });

    const byStatus = Object.entries(statusCounts).map(([status, count]) => ({
      status,
      count,
      percentage: total > 0 ? Math.round((count / total) * 100) : 0,
    }));

    // Calculate resolution time
    const resolvedChallenges = challenges.filter((c) => c.resolvedDate);
    let avgResolutionDays = 0;

    if (resolvedChallenges.length > 0) {
      const totalDays = resolvedChallenges.reduce((sum, c) => {
        const created = new Date(c.createdAt);
        const resolved = new Date(c.resolvedDate!);
        const days = Math.ceil((resolved.getTime() - created.getTime()) / (1000 * 60 * 60 * 24));
        return sum + days;
      }, 0);
      avgResolutionDays = Math.round(totalDays / resolvedChallenges.length);
    }

    // Open vs Resolved ratio
    const openCount = challenges.filter((c) => c.status === 'OPEN' || c.status === 'IN_PROGRESS').length;
    const resolvedCount = challenges.filter((c) => c.status === 'RESOLVED' || c.status === 'CLOSED').length;

    return NextResponse.json({
      total,
      bySeverity,
      byStatus,
      summary: {
        open: openCount,
        resolved: resolvedCount,
        avgResolutionDays,
        resolutionRate: total > 0 ? Math.round((resolvedCount / total) * 100) : 0,
      },
    });
  } catch (error) {
    console.error('Error fetching challenge analytics:', error);
    return NextResponse.json(
      { error: 'Failed to fetch challenge analytics' },
      { status: 500 }
    );
  }
}
