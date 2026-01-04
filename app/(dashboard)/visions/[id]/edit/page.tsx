/**
 * Edit Vision Page
 *
 * Form page for editing an existing vision.
 * Only accessible to users with vision update permissions.
 */

import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';

import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { hasPermission } from '@/lib/auth/permissions';
import { Button } from '@/components/ui/button';
import { VisionForm } from '@/components/vision/vision-form';

interface EditVisionPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditVisionPage({ params }: EditVisionPageProps) {
  const { id } = await params;
  const session = await auth();

  if (!session?.user) {
    redirect('/login');
  }

  // Check permission
  if (!hasPermission(session.user, 'visions', 'update')) {
    redirect(`/visions/${id}`);
  }

  // Fetch vision
  const vision = await prisma.vision.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      description: true,
      startYear: true,
      endYear: true,
      status: true,
    },
  });

  if (!vision) {
    notFound();
  }

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 lg:p-6">
      {/* Back Link */}
      <div>
        <Button variant="ghost" size="sm" asChild>
          <Link href={`/visions/${id}`}>
            <ChevronLeft className="mr-1 h-4 w-4" />
            Back to Vision
          </Link>
        </Button>
      </div>

      {/* Form */}
      <div className="mx-auto w-full max-w-2xl">
        <VisionForm mode="edit" initialData={vision} />
      </div>
    </div>
  );
}
