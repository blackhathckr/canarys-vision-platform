/**
 * Fishbone Diagram Detail Page
 *
 * Displays and allows editing of a fishbone diagram.
 */

import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { Suspense } from 'react';
import { format } from 'date-fns';
import {
  ArrowLeft,
  Loader2,
  Edit,
  AlertTriangle,
  FileText,
  Calendar,
  Layers,
} from 'lucide-react';

import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FishboneDiagram } from '@/components/fishbone/fishbone-diagram';
import { FishboneBuilder } from '@/components/fishbone/fishbone-builder';

interface FishboneDetailPageProps {
  params: Promise<{ id: string }>;
}

async function FishboneDetail({ diagramId }: { diagramId: string }) {
  const session = await auth();

  if (!session?.user) {
    redirect('/login');
  }

  // Fetch diagram with all related data
  const diagram = await prisma.fishboneDiagram.findUnique({
    where: { id: diagramId },
    include: {
      review: {
        select: {
          id: true,
          title: true,
          period: true,
          status: true,
          vision: {
            select: {
              id: true,
              title: true,
            },
          },
        },
      },
      categories: {
        orderBy: { order: 'asc' },
        include: {
          items: {
            orderBy: { order: 'asc' },
            include: {
              challenge: {
                select: {
                  id: true,
                  title: true,
                  severity: true,
                  status: true,
                },
              },
            },
          },
        },
      },
    },
  });

  if (!diagram) {
    notFound();
  }

  const canEdit = hasPermission(session.user, 'reviews', 'update');

  // Fetch available challenges for linking
  const challenges = await prisma.challenge.findMany({
    where: {
      OR: [
        { visionId: diagram.review?.vision?.id },
        { reviewId: diagram.reviewId },
      ],
    },
    select: {
      id: true,
      title: true,
      severity: true,
      status: true,
    },
    orderBy: { createdAt: 'desc' },
  });

  // Calculate stats
  const totalItems = diagram.categories.reduce(
    (sum, cat) => sum + cat.items.length,
    0
  );
  const linkedChallenges = diagram.categories.reduce(
    (sum, cat) =>
      sum + cat.items.filter((item) => item.challengeId).length,
    0
  );

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 lg:p-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/fishbone">
            <ArrowLeft className="mr-1 h-4 w-4" />
            Back to Diagrams
          </Link>
        </Button>
      </div>

      {/* Diagram Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
              <AlertTriangle className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">
                {diagram.title}
              </h1>
              <p className="text-sm text-muted-foreground">
                Created {format(new Date(diagram.createdAt), 'MMMM d, yyyy')}
              </p>
            </div>
          </div>

          {diagram.review && (
            <div className="flex items-center gap-2">
              <Link href={`/reviews/${diagram.review.id}`}>
                <Badge variant="outline" className="gap-1 cursor-pointer">
                  <FileText className="h-3 w-3" />
                  {diagram.review.period}
                </Badge>
              </Link>
              {diagram.review.vision && (
                <Link href={`/visions/${diagram.review.vision.id}`}>
                  <Badge variant="secondary" className="gap-1 cursor-pointer">
                    {diagram.review.vision.title}
                  </Badge>
                </Link>
              )}
            </div>
          )}
        </div>

        {/* Actions */}
        {canEdit && (
          <Button variant="outline" asChild>
            <Link href={`/fishbone/${diagram.id}/edit`}>
              <Edit className="mr-2 h-4 w-4" />
              Edit Details
            </Link>
          </Button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Layers className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-2xl font-bold">{diagram.categories.length}</p>
                <p className="text-xs text-muted-foreground">Categories</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-2xl font-bold">{totalItems}</p>
                <p className="text-xs text-muted-foreground">Causes</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-2xl font-bold">{linkedChallenges}</p>
                <p className="text-xs text-muted-foreground">Linked Challenges</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-2xl font-bold">
                  {format(new Date(diagram.updatedAt), 'MMM d')}
                </p>
                <p className="text-xs text-muted-foreground">Last Updated</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Problem Statement */}
      <Card>
        <CardHeader>
          <CardTitle>Problem Statement</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="whitespace-pre-wrap">{diagram.problem}</p>
        </CardContent>
      </Card>

      {/* Content */}
      <Tabs defaultValue="diagram" className="w-full">
        <TabsList>
          <TabsTrigger value="diagram">Diagram View</TabsTrigger>
          <TabsTrigger value="builder">Builder View</TabsTrigger>
        </TabsList>

        <TabsContent value="diagram" className="mt-6">
          <FishboneDiagram
            title={diagram.title}
            problem={diagram.problem}
            categories={diagram.categories}
          />
        </TabsContent>

        <TabsContent value="builder" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Categories & Causes</CardTitle>
              <CardDescription>
                {canEdit
                  ? 'Add, edit, or remove categories and causes.'
                  : 'View all categories and their associated causes.'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FishboneBuilder
                diagramId={diagram.id}
                initialCategories={diagram.categories}
                availableChallenges={challenges}
                canEdit={canEdit}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function FishboneLoading() {
  return (
    <div className="flex flex-1 items-center justify-center p-8">
      <div className="flex flex-col items-center gap-2">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        <p className="text-sm text-muted-foreground">Loading diagram...</p>
      </div>
    </div>
  );
}

export default async function FishboneDetailPage({
  params,
}: FishboneDetailPageProps) {
  const { id } = await params;

  return (
    <Suspense fallback={<FishboneLoading />}>
      <FishboneDetail diagramId={id} />
    </Suspense>
  );
}
