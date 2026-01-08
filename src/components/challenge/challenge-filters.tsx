'use client';

/**
 * ChallengeFilters Component
 *
 * Client-side filters for challenges page using shadcn components.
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

interface ChallengeFiltersProps {
  visions: { id: string; title: string }[];
  currentView: string;
}

export function ChallengeFilters({ visions, currentView }: ChallengeFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentVisionId = searchParams.get('visionId') || '';
  const currentStatus = searchParams.get('status') || '';
  const currentSeverity = searchParams.get('severity') || '';
  const currentSearch = searchParams.get('search') || '';

  const updateFilters = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.set('view', currentView);
    params.delete('page'); // Reset to first page
    router.push(`/challenges?${params.toString()}`);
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
          <SelectItem value="OPEN">Open</SelectItem>
          <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
          <SelectItem value="RESOLVED">Resolved</SelectItem>
          <SelectItem value="CLOSED">Closed</SelectItem>
          <SelectItem value="DEFERRED">Deferred</SelectItem>
        </SelectContent>
      </Select>

      <Select
        value={currentSeverity || 'all'}
        onValueChange={(value) => updateFilters('severity', value === 'all' ? '' : value)}
      >
        <SelectTrigger className="w-[150px]">
          <SelectValue placeholder="All Severities" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Severities</SelectItem>
          <SelectItem value="CRITICAL">Critical</SelectItem>
          <SelectItem value="HIGH">High</SelectItem>
          <SelectItem value="MEDIUM">Medium</SelectItem>
          <SelectItem value="LOW">Low</SelectItem>
        </SelectContent>
      </Select>

      <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            name="search"
            placeholder="Search challenges..."
            defaultValue={currentSearch}
            className="pl-9 w-[200px]"
          />
        </div>
        <Button type="submit" variant="secondary" size="sm">
          Search
        </Button>
      </form>
    </div>
  );
}
