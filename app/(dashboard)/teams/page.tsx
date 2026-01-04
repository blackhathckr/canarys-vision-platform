/**
 * Teams List Page
 *
 * Displays all teams with hierarchy view and list view options.
 */

import Link from 'next/link';
import { Suspense } from 'react';
import { Users, Loader2, LayoutGrid, FolderTree } from 'lucide-react';

import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TeamCard } from '@/components/team/team-card';
import { TeamHierarchy } from '@/components/team/team-hierarchy';
import { CreateTeamDialog } from '@/components/team/create-team-dialog';
import { buildTeamTree } from '@/lib/utils/team-tree';

interface TeamsPageProps {
  searchParams: Promise<{
    view?: 'grid' | 'hierarchy';
    visionId?: string;
  }>;
}

async function TeamsList({
  searchParams,
}: {
  searchParams: TeamsPageProps['searchParams'];
}) {
  const params = await searchParams;
  const session = await auth();

  if (!session?.user) {
    return null;
  }

  // Fetch all teams
  const teams = await prisma.team.findMany({
    where: params.visionId ? { visionId: params.visionId } : {},
    select: {
      id: true,
      name: true,
      description: true,
      color: true,
      parentId: true,
      visionId: true,
      createdAt: true,
      vision: {
        select: {
          id: true,
          title: true,
        },
      },
      parent: {
        select: {
          id: true,
          name: true,
        },
      },
      _count: {
        select: {
          members: true,
          subTeams: true,
          activities: true,
        },
      },
    },
    orderBy: { name: 'asc' },
  });

  const canCreate = hasPermission(session.user, 'teams', 'create');

  if (teams.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-12 text-center">
        <Users className="h-12 w-12 text-muted-foreground/50" />
        <h3 className="mt-4 text-lg font-semibold">No teams found</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Get started by creating your first team.
        </p>
        {canCreate && (
          <div className="mt-4">
            <CreateTeamDialog />
          </div>
        )}
      </div>
    );
  }

  const view = params.view || 'grid';
  const hierarchyTeams = buildTeamTree(teams);

  return (
    <Tabs defaultValue={view} className="w-full">
      <TabsList>
        <TabsTrigger value="grid" className="gap-2">
          <LayoutGrid className="h-4 w-4" />
          Grid View
        </TabsTrigger>
        <TabsTrigger value="hierarchy" className="gap-2">
          <FolderTree className="h-4 w-4" />
          Hierarchy
        </TabsTrigger>
      </TabsList>

      <TabsContent value="grid" className="mt-6">
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {teams.map((team) => (
            <TeamCard key={team.id} team={team} />
          ))}
        </div>
      </TabsContent>

      <TabsContent value="hierarchy" className="mt-6">
        <Card>
          <CardHeader>
            <CardTitle>Team Hierarchy</CardTitle>
          </CardHeader>
          <CardContent>
            <TeamHierarchy teams={hierarchyTeams} />
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}

function TeamsLoading() {
  return (
    <div className="flex items-center justify-center py-12">
      <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
    </div>
  );
}

export default async function TeamsPage({ searchParams }: TeamsPageProps) {
  const session = await auth();

  if (!session?.user) {
    return null;
  }

  const canCreate = hasPermission(session.user, 'teams', 'create');

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 lg:p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Teams</h1>
          <p className="text-muted-foreground">
            Manage your organization&apos;s teams and their members
          </p>
        </div>
        {canCreate && <CreateTeamDialog />}
      </div>

      {/* Teams List */}
      <Suspense fallback={<TeamsLoading />}>
        <TeamsList searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
