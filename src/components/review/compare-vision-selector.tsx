'use client';

/**
 * CompareVisionSelector Component
 *
 * Client-side vision selector for compare page using shadcn components.
 */

import { useRouter, useSearchParams } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface CompareVisionSelectorProps {
  visions: { id: string; title: string; _count: { reviews: number } }[];
}

export function CompareVisionSelector({ visions }: CompareVisionSelectorProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentVisionId = searchParams.get('visionId') || '';

  const handleVisionChange = (visionId: string) => {
    if (visionId && visionId !== 'none') {
      router.push(`/reviews/compare?visionId=${visionId}`);
    } else {
      router.push('/reviews/compare');
    }
  };

  return (
    <div className="flex items-end gap-4">
      <div className="flex-1 space-y-2">
        <Label>Vision</Label>
        <Select
          value={currentVisionId || 'none'}
          onValueChange={handleVisionChange}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select a vision" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">Select a vision</SelectItem>
            {visions.map((vision) => (
              <SelectItem key={vision.id} value={vision.id}>
                {vision.title} ({vision._count.reviews} reviews)
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
