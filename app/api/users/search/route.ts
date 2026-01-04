/**
 * User Search API
 *
 * Search for users (used for mentions and assignments).
 */

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';

/**
 * GET /api/users/search
 * Search for users by name or email
 */
export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q') || '';
    const limit = parseInt(searchParams.get('limit') || '10', 10);
    const excludeCurrentUser = searchParams.get('excludeCurrent') === 'true';

    if (query.length < 1) {
      // Return most recent active users
      const users = await prisma.user.findMany({
        where: {
          isActive: true,
          ...(excludeCurrentUser && { id: { not: session.user.id } }),
        },
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          avatar: true,
          role: true,
        },
        orderBy: { lastLogin: 'desc' },
        take: limit,
      });

      return NextResponse.json({ users });
    }

    // Search by name or email
    const users = await prisma.user.findMany({
      where: {
        isActive: true,
        ...(excludeCurrentUser && { id: { not: session.user.id } }),
        OR: [
          {
            firstName: {
              contains: query,
              mode: 'insensitive',
            },
          },
          {
            lastName: {
              contains: query,
              mode: 'insensitive',
            },
          },
          {
            email: {
              contains: query,
              mode: 'insensitive',
            },
          },
        ],
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        avatar: true,
        role: true,
      },
      orderBy: [{ firstName: 'asc' }, { lastName: 'asc' }],
      take: limit,
    });

    return NextResponse.json({ users });
  } catch (error) {
    console.error('Error searching users:', error);
    return NextResponse.json(
      { error: 'Failed to search users' },
      { status: 500 }
    );
  }
}
