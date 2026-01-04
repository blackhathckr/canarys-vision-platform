/**
 * New Document Upload Page
 *
 * Upload new documents to Azure Blob Storage.
 */

import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { Card } from '@/components/ui/card';
import { DocumentUploadClient } from './client';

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

export default async function NewDocumentPage() {
  const { visions } = await getVisions();

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 lg:p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Upload Document</h1>
        <p className="text-muted-foreground">
          Upload a new document to the repository
        </p>
      </div>

      <Card className="p-6">
        <DocumentUploadClient visions={visions} />
      </Card>
    </div>
  );
}
