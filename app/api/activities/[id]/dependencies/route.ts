/**
 * Activity Dependencies API
 *
 * GET /api/activities/[id]/dependencies - Get activity dependencies
 * POST /api/activities/[id]/dependencies - Add dependency
 * DELETE /api/activities/[id]/dependencies - Remove dependency
 */

import { NextRequest, NextResponse } from 'next/server';

import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';
import { createDependencySchema } from '@/lib/validations/activity';

interface RouteContext {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/activities/[id]/dependencies
 * Returns dependencies for a specific activity.
 */
export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!hasPermission(session.user, 'activities', 'read')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { id: activityId } = await context.params;

    // Verify activity exists
    const activity = await prisma.activity.findUnique({
      where: { id: activityId },
    });

    if (!activity) {
      return NextResponse.json(
        { error: 'Activity not found' },
        { status: 404 }
      );
    }

    // Get dependencies (activities this activity depends on)
    const blockedBy = await prisma.activityDependency.findMany({
      where: { activityId },
      include: {
        dependsOn: {
          select: {
            id: true,
            title: true,
            status: true,
            priority: true,
            progress: true,
            endDate: true,
          },
        },
      },
    });

    // Get dependents (activities that depend on this activity)
    const blocking = await prisma.activityDependency.findMany({
      where: { dependsOnId: activityId },
      include: {
        activity: {
          select: {
            id: true,
            title: true,
            status: true,
            priority: true,
            progress: true,
            startDate: true,
          },
        },
      },
    });

    return NextResponse.json({
      blockedBy: blockedBy.map((dep) => ({
        id: dep.id,
        dependencyType: dep.dependencyType,
        activity: dep.dependsOn,
      })),
      blocking: blocking.map((dep) => ({
        id: dep.id,
        dependencyType: dep.dependencyType,
        activity: dep.activity,
      })),
    });
  } catch (error) {
    console.error('Error fetching dependencies:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/activities/[id]/dependencies
 * Adds a dependency to an activity.
 */
export async function POST(request: NextRequest, context: RouteContext) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!hasPermission(session.user, 'activities', 'update')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { id: activityId } = await context.params;
    const body = await request.json();
    const validatedData = createDependencySchema.parse(body);

    // Verify activity exists
    const activity = await prisma.activity.findUnique({
      where: { id: activityId },
    });

    if (!activity) {
      return NextResponse.json(
        { error: 'Activity not found' },
        { status: 404 }
      );
    }

    // Verify dependent activity exists
    const dependsOn = await prisma.activity.findUnique({
      where: { id: validatedData.dependsOnId },
    });

    if (!dependsOn) {
      return NextResponse.json(
        { error: 'Dependent activity not found' },
        { status: 404 }
      );
    }

    // Prevent self-dependency
    if (activityId === validatedData.dependsOnId) {
      return NextResponse.json(
        { error: 'Activity cannot depend on itself' },
        { status: 400 }
      );
    }

    // Check for circular dependency
    const wouldCreateCycle = await checkCircularDependency(
      activityId,
      validatedData.dependsOnId
    );

    if (wouldCreateCycle) {
      return NextResponse.json(
        { error: 'This would create a circular dependency' },
        { status: 400 }
      );
    }

    // Check if dependency already exists
    const existing = await prisma.activityDependency.findUnique({
      where: {
        activityId_dependsOnId: {
          activityId,
          dependsOnId: validatedData.dependsOnId,
        },
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: 'Dependency already exists' },
        { status: 409 }
      );
    }

    // Create dependency
    const dependency = await prisma.activityDependency.create({
      data: {
        activityId,
        dependsOnId: validatedData.dependsOnId,
        dependencyType: validatedData.dependencyType,
      },
      include: {
        dependsOn: {
          select: {
            id: true,
            title: true,
            status: true,
          },
        },
      },
    });

    // Create audit log
    await prisma.auditLog.create({
      data: {
        userId: session.user.id,
        action: 'CREATE',
        entityType: 'ActivityDependency',
        entityId: dependency.id,
        changes: { created: dependency },
      },
    });

    return NextResponse.json({ dependency }, { status: 201 });
  } catch (error) {
    console.error('Error creating dependency:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/activities/[id]/dependencies
 * Removes a dependency from an activity.
 */
export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!hasPermission(session.user, 'activities', 'update')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { id: activityId } = await context.params;
    const { searchParams } = new URL(request.url);
    const dependsOnId = searchParams.get('dependsOnId');

    if (!dependsOnId) {
      return NextResponse.json(
        { error: 'dependsOnId is required' },
        { status: 400 }
      );
    }

    // Find and delete dependency
    const dependency = await prisma.activityDependency.findUnique({
      where: {
        activityId_dependsOnId: {
          activityId,
          dependsOnId,
        },
      },
    });

    if (!dependency) {
      return NextResponse.json(
        { error: 'Dependency not found' },
        { status: 404 }
      );
    }

    await prisma.activityDependency.delete({
      where: { id: dependency.id },
    });

    // Create audit log
    await prisma.auditLog.create({
      data: {
        userId: session.user.id,
        action: 'DELETE',
        entityType: 'ActivityDependency',
        entityId: dependency.id,
        changes: { deleted: dependency },
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting dependency:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * Check if adding a dependency would create a circular reference
 */
async function checkCircularDependency(
  activityId: string,
  dependsOnId: string
): Promise<boolean> {
  // Get all activities that dependsOnId depends on (recursively)
  const visited = new Set<string>();

  async function checkDependencies(currentId: string): Promise<boolean> {
    if (currentId === activityId) {
      return true; // Found a cycle
    }

    if (visited.has(currentId)) {
      return false; // Already checked this path
    }

    visited.add(currentId);

    const dependencies = await prisma.activityDependency.findMany({
      where: { activityId: currentId },
      select: { dependsOnId: true },
    });

    for (const dep of dependencies) {
      if (await checkDependencies(dep.dependsOnId)) {
        return true;
      }
    }

    return false;
  }

  return checkDependencies(dependsOnId);
}
