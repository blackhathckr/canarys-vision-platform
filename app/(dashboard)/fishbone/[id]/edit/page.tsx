/**
 * Fishbone Diagram Edit Page
 *
 * Edit an existing fishbone diagram's details.
 */

import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, AlertTriangle } from 'lucide-react';

import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FishboneForm } from '@/components/fishbone/fishbone-form';

interface EditFishbonePageProps {
  params: Promise<{ id: string }>;
}

export default async function EditFishbonePage({
  params,
}: EditFishbonePageProps) {
  const session = await auth();

  if (!session?.user) {
    redirect('/login');
  }

  if (!hasPermission(session.user, 'reviews', 'update')) {
    redirect('/fishbone');
  }

  const { id } = await params;

  // Fetch diagram
  const diagram = await prisma.fishboneDiagram.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      problem: true,
      reviewId: true,
    },
  });

  if (!diagram) {
    notFound();
  }

  // Fetch reviews for selection
  const reviews = await prisma.review.findMany({
    select: { id: true, title: true, period: true },
    orderBy: { reviewDate: 'desc' },
    take: 50,
  });

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 lg:p-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href={`/fishbone/${diagram.id}`}>
            <ArrowLeft className="mr-1 h-4 w-4" />
            Back to Diagram
          </Link>
        </Button>
      </div>

      {/* Page Title */}
      <div className="flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
          <AlertTriangle className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Edit Fishbone Diagram
          </h1>
          <p className="text-muted-foreground">
            Update the diagram details and problem statement.
          </p>
        </div>
      </div>

      {/* Form */}
      <Card>
        <CardHeader>
          <CardTitle>Diagram Details</CardTitle>
          <CardDescription>
            Update the title, problem statement, and review association.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FishboneForm
            reviews={reviews}
            mode="edit"
            initialData={{
              id: diagram.id,
              title: diagram.title,
              problem: diagram.problem,
              reviewId: diagram.reviewId,
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
