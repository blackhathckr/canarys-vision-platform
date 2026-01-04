/**
 * Comments API
 *
 * List and create comments.
 */

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import {
  createCommentSchema,
  commentQuerySchema,
  extractMentions,
} from '@/lib/validations/comment';
import { notificationPayloads } from '@/lib/validations/notification';

/**
 * GET /api/comments
 * List comments for an entity
 */
export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const query = commentQuerySchema.parse({
      activityId: searchParams.get('activityId'),
      challengeId: searchParams.get('challengeId'),
      riskId: searchParams.get('riskId'),
      page: searchParams.get('page'),
      limit: searchParams.get('limit'),
    });

    // Build where clause
    const where: Record<string, string> = {};

    if (query.activityId) {
      where.activityId = query.activityId;
    } else if (query.challengeId) {
      where.challengeId = query.challengeId;
    } else if (query.riskId) {
      where.riskId = query.riskId;
    } else {
      return NextResponse.json(
        { error: 'Must specify activityId, challengeId, or riskId' },
        { status: 400 }
      );
    }

    const skip = (query.page - 1) * query.limit;

    const [comments, total] = await Promise.all([
      prisma.comment.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: query.limit,
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              avatar: true,
              email: true,
            },
          },
        },
      }),
      prisma.comment.count({ where }),
    ]);

    // Serialize dates
    const serializedComments = comments.map((c) => ({
      ...c,
      createdAt: c.createdAt.toISOString(),
      updatedAt: c.updatedAt.toISOString(),
    }));

    return NextResponse.json({
      comments: serializedComments,
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.ceil(total / query.limit),
      },
    });
  } catch (error) {
    console.error('Error fetching comments:', error);
    return NextResponse.json(
      { error: 'Failed to fetch comments' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/comments
 * Create a new comment
 */
export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const data = createCommentSchema.parse(body);

    // Extract mentions from content
    const mentions = extractMentions(data.content);

    // Create comment
    const comment = await prisma.comment.create({
      data: {
        content: data.content,
        userId: session.user.id,
        activityId: data.activityId,
        challengeId: data.challengeId,
        riskId: data.riskId,
        mentions,
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatar: true,
            email: true,
          },
        },
        activity: {
          select: { id: true, title: true },
        },
        challenge: {
          select: { id: true, title: true },
        },
        risk: {
          select: { id: true, title: true },
        },
      },
    });

    // Create notifications for mentioned users
    if (mentions.length > 0) {
      const commenterName = `${session.user.firstName} ${session.user.lastName}`;

      // Determine entity type and details
      let entityType = '';
      let entityTitle = '';
      let actionUrl = '';

      if (comment.activity) {
        entityType = 'activity';
        entityTitle = comment.activity.title;
        actionUrl = `/activities/${comment.activity.id}`;
      } else if (comment.challenge) {
        entityType = 'challenge';
        entityTitle = comment.challenge.title;
        actionUrl = `/challenges/${comment.challenge.id}`;
      } else if (comment.risk) {
        entityType = 'risk';
        entityTitle = comment.risk.title;
        actionUrl = `/risks/${comment.risk.id}`;
      }

      const payload = notificationPayloads.mention(
        commenterName,
        entityType,
        entityTitle,
        actionUrl
      );

      // Create notifications for each mentioned user
      await prisma.notification.createMany({
        data: mentions
          .filter((userId) => userId !== session.user.id) // Don't notify self
          .map((userId) => ({
            userId,
            type: payload.type,
            title: payload.title,
            message: payload.message,
            actionUrl: payload.actionUrl,
            metadata: {
              commentId: comment.id,
              commenterId: session.user.id,
            },
          })),
      });
    }

    return NextResponse.json(
      {
        ...comment,
        createdAt: comment.createdAt.toISOString(),
        updatedAt: comment.updatedAt.toISOString(),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating comment:', error);
    return NextResponse.json(
      { error: 'Failed to create comment' },
      { status: 500 }
    );
  }
}
