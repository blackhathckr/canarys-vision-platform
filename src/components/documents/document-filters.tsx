'use client';

/**
 * DocumentFilters Component
 *
 * Filter controls for the documents page with vision and category selection.
 */

import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { useCallback, useState } from 'react';
import { Search, X } from 'lucide-react';

import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { documentCategoryLabels } from '@/lib/validations/document';

interface Vision {
  id: string;
  title: string;
}

interface DocumentFiltersProps {
  visions: Vision[];
  currentFilters: {
    visionId?: string;
    category?: string;
    search?: string;
  };
}

const categoryOptions = Object.entries(documentCategoryLabels).map(([value, label]) => ({
  value,
  label,
}));

export function DocumentFilters({ visions, currentFilters }: DocumentFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [searchValue, setSearchValue] = useState(currentFilters.search || '');

  const createQueryString = useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());

      Object.entries(updates).forEach(([key, value]) => {
        if (value === null || value === '') {
          params.delete(key);
        } else {
          params.set(key, value);
        }
      });

      return params.toString();
    },
    [searchParams]
  );

  const updateFilter = (key: string, value: string | null) => {
    const query = createQueryString({ [key]: value });
    router.push(`${pathname}${query ? `?${query}` : ''}`);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    updateFilter('search', searchValue || null);
  };

  const clearFilters = () => {
    setSearchValue('');
    router.push(pathname);
  };

  const hasActiveFilters = currentFilters.visionId || currentFilters.category || currentFilters.search;

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-3">
        {/* Vision Filter */}
        <Select
          value={currentFilters.visionId || 'all'}
          onValueChange={(value) => updateFilter('visionId', value === 'all' ? null : value)}
        >
          <SelectTrigger className="w-[200px]">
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

        {/* Category Filter */}
        <Select
          value={currentFilters.category || 'all'}
          onValueChange={(value) => updateFilter('category', value === 'all' ? null : value)}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categoryOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Clear Filters */}
        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={clearFilters} className="h-10">
            <X className="h-4 w-4 mr-1" />
            Clear
          </Button>
        )}
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="flex items-center gap-2">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search documents..."
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            className="pl-9 w-[250px]"
          />
        </div>
        <Button type="submit" variant="secondary" size="sm" className="h-10">
          Search
        </Button>
      </form>
    </div>
  );
}
