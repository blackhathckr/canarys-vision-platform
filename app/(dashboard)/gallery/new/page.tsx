/**
 * New Gallery Upload Page
 *
 * Upload new images to Azure Blob Storage.
 */

import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { Card } from '@/components/ui/card';
import { GalleryUploadClient } from './client';

async function getVisions() {
  const session = await auth();
  if (!session?.user) {
    redirect('/login');
  }

  const visions = await prisma.vision.findMany({
    select: {
      id: true,
      title: true,
    },
    orderBy: { title: 'asc' },
  });

  return { visions };
}

export default async function NewGalleryPage() {
  const { visions } = await getVisions();

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 lg:p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Upload Image</h1>
        <p className="text-muted-foreground">
          Upload a new image to the gallery
        </p>
      </div>

      <Card className="p-6">
        <GalleryUploadClient visions={visions} />
      </Card>
    </div>
  );
}
