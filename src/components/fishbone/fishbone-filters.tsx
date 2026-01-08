'use client';

/**
 * FishboneFilters Component
 *
 * Client-side filters for fishbone page using shadcn components.
 */

import { useRouter, useSearchParams } from 'next/navigation';
import { Search } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface FishboneFiltersProps {
  reviews: { id: string; title: string; period: string }[];
}

export function FishboneFilters({ reviews }: FishboneFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentReviewId = searchParams.get('reviewId') || '';
  const currentSearch = searchParams.get('search') || '';

  const updateFilters = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.delete('page'); // Reset to first page
    router.push(`/fishbone?${params.toString()}`);
  };

  const handleSearchSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const search = formData.get('search') as string;
    updateFilters('search', search);
  };

  return (
    <div className="flex flex-wrap items-center gap-4">
      <Select
        value={currentReviewId || 'all'}
        onValueChange={(value) => updateFilters('reviewId', value === 'all' ? '' : value)}
      >
        <SelectTrigger className="w-[250px]">
          <SelectValue placeholder="All Reviews" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Reviews</SelectItem>
          {reviews.map((review) => (
            <SelectItem key={review.id} value={review.id}>
              {review.period} - {review.title}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 flex-1">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            name="search"
            placeholder="Search diagrams..."
            defaultValue={currentSearch}
            className="pl-9"
          />
        </div>
        <Button type="submit" variant="secondary" size="sm">
          Search
        </Button>
      </form>
    </div>
  );
}
