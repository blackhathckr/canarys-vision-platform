'use client';

/**
 * VisionFilters Component
 *
 * Filter controls for the vision listing page.
 * Includes search, status filter, and year range filter.
 */

import { useCallback, useState, useTransition } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, X, Filter } from 'lucide-react';
import { useDebouncedCallback } from 'use-debounce';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';

import type { VisionStatus } from '@/lib/validations/vision';

interface VisionFiltersProps {
  currentFilters: {
    search?: string;
    status?: VisionStatus;
    sortBy?: string;
    sortOrder?: string;
  };
}

const statusOptions: { value: VisionStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All Statuses' },
  { value: 'DRAFT', label: 'Draft' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'ON_HOLD', label: 'On Hold' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'ARCHIVED', label: 'Archived' },
];

const sortOptions = [
  { value: 'createdAt:desc', label: 'Newest First' },
  { value: 'createdAt:asc', label: 'Oldest First' },
  { value: 'title:asc', label: 'Title (A-Z)' },
  { value: 'title:desc', label: 'Title (Z-A)' },
  { value: 'progress:desc', label: 'Progress (High to Low)' },
  { value: 'progress:asc', label: 'Progress (Low to High)' },
  { value: 'startYear:desc', label: 'Start Year (Latest)' },
  { value: 'startYear:asc', label: 'Start Year (Earliest)' },
];

export function VisionFilters({ currentFilters }: VisionFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [searchValue, setSearchValue] = useState(currentFilters.search || '');

  // Create URL with new params
  const createQueryString = useCallback(
    (params: Record<string, string | null>) => {
      const newSearchParams = new URLSearchParams(searchParams.toString());

      Object.entries(params).forEach(([key, value]) => {
        if (value === null || value === '' || value === 'all') {
          newSearchParams.delete(key);
        } else {
          newSearchParams.set(key, value);
        }
      });

      // Reset to page 1 when filters change
      newSearchParams.delete('page');

      return newSearchParams.toString();
    },
    [searchParams]
  );

  // Update URL with new filter
  const updateFilter = useCallback(
    (params: Record<string, string | null>) => {
      startTransition(() => {
        const queryString = createQueryString(params);
        router.push(`/visions${queryString ? `?${queryString}` : ''}`);
      });
    },
    [createQueryString, router]
  );

  // Debounced search
  const debouncedSearch = useDebouncedCallback((value: string) => {
    updateFilter({ search: value || null });
  }, 300);

  const handleSearchChange = (value: string) => {
    setSearchValue(value);
    debouncedSearch(value);
  };

  const handleStatusChange = (value: string) => {
    updateFilter({ status: value === 'all' ? null : value });
  };

  const handleSortChange = (value: string) => {
    const [sortBy, sortOrder] = value.split(':');
    updateFilter({ sortBy, sortOrder });
  };

  const clearFilters = () => {
    setSearchValue('');
    startTransition(() => {
      router.push('/visions');
    });
  };

  // Count active filters
  const activeFilterCount = [
    currentFilters.search,
    currentFilters.status,
  ].filter(Boolean).length;

  const currentSort = `${currentFilters.sortBy || 'createdAt'}:${
    currentFilters.sortOrder || 'desc'
  }`;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 sm:flex-row">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search visions..."
            value={searchValue}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="pl-9"
          />
          {searchValue && (
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2"
              onClick={() => handleSearchChange('')}
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>

        {/* Status Filter */}
        <Select
          value={currentFilters.status || 'all'}
          onValueChange={handleStatusChange}
        >
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            {statusOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Sort */}
        <Select value={currentSort} onValueChange={handleSortChange}>
          <SelectTrigger className="w-full sm:w-[200px]">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            {sortOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Active Filters */}
      {activeFilterCount > 0 && (
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">
            Active filters:
          </span>
          {currentFilters.search && (
            <Badge variant="secondary" className="gap-1">
              Search: {currentFilters.search}
              <button
                onClick={() => handleSearchChange('')}
                className="ml-1 hover:text-foreground"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}
          {currentFilters.status && (
            <Badge variant="secondary" className="gap-1">
              Status:{' '}
              {statusOptions.find((s) => s.value === currentFilters.status)
                ?.label || currentFilters.status}
              <button
                onClick={() => handleStatusChange('all')}
                className="ml-1 hover:text-foreground"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="h-7 text-xs"
          >
            Clear all
          </Button>
        </div>
      )}

      {/* Loading indicator */}
      {isPending && (
        <div className="h-1 w-full overflow-hidden rounded-full bg-muted">
          <div className="h-full w-1/3 animate-pulse rounded-full bg-primary" />
        </div>
      )}
    </div>
  );
}
