'use client';

/**
 * ReviewFilters Component
 *
 * Client-side filters for reviews page using shadcn components.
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

interface ReviewFiltersProps {
  visions: { id: string; title: string }[];
}

export function ReviewFilters({ visions }: ReviewFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentVisionId = searchParams.get('visionId') || '';
  const currentStatus = searchParams.get('status') || '';
  const currentSearch = searchParams.get('search') || '';

  const updateFilters = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.delete('page'); // Reset to first page
    router.push(`/reviews?${params.toString()}`);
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
        value={currentVisionId || 'all'}
        onValueChange={(value) => updateFilters('visionId', value === 'all' ? '' : value)}
      >
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="All Visions" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Visions</SelectItem>
          {visions.map((vision) => (
            <SelectItem key={vision.id} value={vision.id}>
              {vision.title}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={currentStatus || 'all'}
        onValueChange={(value) => updateFilters('status', value === 'all' ? '' : value)}
      >
        <SelectTrigger className="w-[150px]">
          <SelectValue placeholder="All Statuses" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Statuses</SelectItem>
          <SelectItem value="DRAFT">Draft</SelectItem>
          <SelectItem value="IN_REVIEW">In Review</SelectItem>
          <SelectItem value="APPROVED">Approved</SelectItem>
          <SelectItem value="PUBLISHED">Published</SelectItem>
        </SelectContent>
      </Select>

      <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 flex-1">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            name="search"
            placeholder="Search reviews..."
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
