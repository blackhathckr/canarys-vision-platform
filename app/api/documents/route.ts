/**
 * Documents API
 *
 * List and create documents.
 */

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';
import { createDocumentSchema, documentQuerySchema } from '@/lib/validations/document';

/**
 * GET /api/documents
 * List all documents with optional filters
 */
export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const query = documentQuerySchema.parse({
      visionId: searchParams.get('visionId'),
      reviewId: searchParams.get('reviewId'),
      activityId: searchParams.get('activityId'),
      category: searchParams.get('category'),
      tag: searchParams.get('tag'),
      search: searchParams.get('search'),
      page: searchParams.get('page'),
      limit: searchParams.get('limit'),
    });

    // Build where clause
    const where: Record<string, unknown> = {};

    if (query.visionId) {
      where.visionId = query.visionId;
    }

    if (query.reviewId) {
      where.reviewId = query.reviewId;
    }

    if (query.activityId) {
      where.activityId = query.activityId;
    }

    if (query.category) {
      where.category = query.category;
    }

    if (query.tag) {
      where.tags = {
        has: query.tag,
      };
    }

    if (query.search) {
      where.OR = [
        { title: { contains: query.search, mode: 'insensitive' } },
        { description: { contains: query.search, mode: 'insensitive' } },
        { fileName: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const skip = (query.page - 1) * query.limit;

    const [documents, total] = await Promise.all([
      prisma.document.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: query.limit,
        include: {
          uploadedBy: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              avatar: true,
            },
          },
          vision: {
            select: {
              id: true,
              title: true,
            },
          },
          review: {
            select: {
              id: true,
              title: true,
            },
          },
          activity: {
            select: {
              id: true,
              title: true,
            },
          },
        },
      }),
      prisma.document.count({ where }),
    ]);

    // Serialize dates
    const serializedDocuments = documents.map((doc) => ({
      ...doc,
      createdAt: doc.createdAt.toISOString(),
      updatedAt: doc.updatedAt.toISOString(),
    }));

    return NextResponse.json({
      documents: serializedDocuments,
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.ceil(total / query.limit),
      },
    });
  } catch (error) {
    console.error('Error fetching documents:', error);
    return NextResponse.json(
      { error: 'Failed to fetch documents' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/documents
 * Create a new document (after file upload)
 */
export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!hasPermission(session.user, 'documents', 'create')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const data = createDocumentSchema.parse(body);

    const document = await prisma.document.create({
      data: {
        ...data,
        uploadedById: session.user.id,
      },
      include: {
        uploadedBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            avatar: true,
          },
        },
        vision: data.visionId
          ? {
              select: {
                id: true,
                title: true,
              },
            }
          : undefined,
      },
    });

    return NextResponse.json(
      {
        ...document,
        createdAt: document.createdAt.toISOString(),
        updatedAt: document.updatedAt.toISOString(),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating document:', error);
    return NextResponse.json(
      { error: 'Failed to create document' },
      { status: 500 }
    );
  }
}
