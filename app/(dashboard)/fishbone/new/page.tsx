/**
 * New Fishbone Diagram Page
 *
 * Create a new fishbone diagram.
 */

import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, AlertTriangle } from 'lucide-react';

import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FishboneForm } from '@/components/fishbone/fishbone-form';

interface NewFishbonePageProps {
  searchParams: Promise<{
    reviewId?: string;
  }>;
}

export default async function NewFishbonePage({
  searchParams,
}: NewFishbonePageProps) {
  const session = await auth();

  if (!session?.user) {
    redirect('/login');
  }

  if (!hasPermission(session.user, 'reviews', 'create')) {
    redirect('/fishbone');
  }

  const params = await searchParams;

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
          <Link href="/fishbone">
            <ArrowLeft className="mr-1 h-4 w-4" />
            Back to Diagrams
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
            Create Fishbone Diagram
          </h1>
          <p className="text-muted-foreground">
            Analyze root causes using the Ishikawa method.
          </p>
        </div>
      </div>

      {/* Form */}
      <Card>
        <CardHeader>
          <CardTitle>Diagram Details</CardTitle>
          <CardDescription>
            Define the problem statement and configure the initial categories.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FishboneForm
            reviews={reviews}
            mode="create"
            defaultReviewId={params.reviewId}
          />
        </CardContent>
      </Card>

      {/* Info Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">About Fishbone Diagrams</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          <p>
            The fishbone diagram (also known as Ishikawa or cause-and-effect
            diagram) is a visualization tool used to identify potential root
            causes of a problem. The default 6M categories are:
          </p>
          <ul className="list-disc list-inside mt-2 space-y-1">
            <li>
              <strong>Man</strong> - Human factors, skills, training
            </li>
            <li>
              <strong>Machine</strong> - Equipment, technology, tools
            </li>
            <li>
              <strong>Method</strong> - Processes, procedures, policies
            </li>
            <li>
              <strong>Material</strong> - Raw materials, inputs, resources
            </li>
            <li>
              <strong>Measurement</strong> - Data, metrics, inspection
            </li>
            <li>
              <strong>Mother Nature</strong> - Environment, external factors
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
