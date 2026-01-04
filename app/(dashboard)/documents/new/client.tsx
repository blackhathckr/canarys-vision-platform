'use client';

import { useRouter } from 'next/navigation';
import { DocumentUpload } from '@/components/documents';

interface Vision {
  id: string;
  title: string;
}

interface DocumentUploadClientProps {
  visions: Vision[];
}

export function DocumentUploadClient({ visions }: DocumentUploadClientProps) {
  const router = useRouter();

  return (
    <DocumentUpload
      visions={visions}
      onUploadComplete={() => {
        router.push('/documents');
      }}
      onCancel={() => router.back()}
    />
  );
}
