'use client';

import { useRouter } from 'next/navigation';
import { GalleryUpload } from '@/components/documents';

interface Vision {
  id: string;
  title: string;
}

interface GalleryUploadClientProps {
  visions: Vision[];
}

export function GalleryUploadClient({ visions }: GalleryUploadClientProps) {
  const router = useRouter();

  return (
    <GalleryUpload
      visions={visions}
      onUploadComplete={() => {
        router.push('/gallery');
      }}
      onCancel={() => router.back()}
    />
  );
}
