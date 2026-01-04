'use client';

/**
 * ActivityList Component
 *
 * Displays a list of activities with filtering and sorting capabilities.
 */

import { useState, useEffect, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useDebounce } from 'use-debounce';
import {
  Search,
  Filter,
  Plus,
  Loader2,
  ArrowUpDown,
  X,
  LayoutGrid,
  List,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ActivityCard } from './activity-card';

import type { ActivityStatus, Priority } from '@/lib/validations/activity';

interface Activity {
  id: string;
  title: string;
  description: string | null;
  status: ActivityStatus;
  priority: Priority;
  progress: number;
  startDate: string | null;
  endDate: string | null;
  parentId: string | null;
  createdAt: string;
  vision: { id: string; title: string } | null;
  milestone: { id: string; title: string; label: string } | null;
  team: { id: string; name: string; color: string | null } | null;
  assignedTo: {
    id: string;
    firstName: string;
    lastName: string;
    avatar: string | null;
  } | null;
  _count: {
    subActivities: number;
    comments: number;
    attachments: number;
    blockedBy: number;
    blocking: number;
  };
}

interface ActivityListProps {
  visionId?: string;
  teamId?: string;
  milestoneId?: string;
  showFilters?: boolean;
  showAddButton?: boolean;
  canCreate?: boolean;
  defaultView?: 'grid' | 'list';
}

export function ActivityList({
  visionId,
  teamId,
  milestoneId,
  showFilters = true,
  showAddButton = true,
  canCreate = false,
  defaultView = 'grid',
}: ActivityListProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [activities, setActivities] = useState<Activity[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>(defaultView);

  // Filters
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [debouncedSearch] = useDebounce(search, 300);
  const [status, setStatus] = useState<ActivityStatus | 'all'>(
    (searchParams.get('status') as ActivityStatus) || 'all'
  );
  const [priority, setPriority] = useState<Priority | 'all'>(
    (searchParams.get('priority') as Priority) || 'all'
  );
  const [sortBy, setSortBy] = useState(searchParams.get('sortBy') || 'createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>(
    (searchParams.get('sortOrder') as 'asc' | 'desc') || 'desc'
  );

  const hasActiveFilters = status !== 'all' || priority !== 'all' || debouncedSearch;

  const fetchActivities = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      params.set('page', page.toString());
      params.set('limit', '20');
      params.set('sortBy', sortBy);
      params.set('sortOrder', sortOrder);

      if (visionId) params.set('visionId', visionId);
      if (teamId) params.set('teamId', teamId);
      if (milestoneId) params.set('milestoneId', milestoneId);
      if (debouncedSearch) params.set('search', debouncedSearch);
      if (status !== 'all') params.set('status', status);
      if (priority !== 'all') params.set('priority', priority);

      const response = await fetch(`/api/activities?${params.toString()}`);

      if (response.ok) {
        const data = await response.json();
        setActivities(data.activities);
        setTotal(data.pagination.total);
      }
    } catch (error) {
      console.error('Error fetching activities:', error);
    } finally {
      setIsLoading(false);
    }
  }, [
    page,
    sortBy,
    sortOrder,
    visionId,
    teamId,
    milestoneId,
    debouncedSearch,
    status,
    priority,
  ]);

  useEffect(() => {
    fetchActivities();
  }, [fetchActivities]);

  const clearFilters = () => {
    setSearch('');
    setStatus('all');
    setPriority('all');
    setPage(1);
  };

  const toggleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  if (isLoading && activities.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      {showFilters && (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 items-center gap-2">
            {/* Search */}
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search activities..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="pl-9"
              />
            </div>

            {/* Status Filter */}
            <Select
              value={status}
              onValueChange={(value) => {
                setStatus(value as ActivityStatus | 'all');
                setPage(1);
              }}
            >
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="NOT_STARTED">Not Started</SelectItem>
                <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                <SelectItem value="ON_HOLD">On Hold</SelectItem>
                <SelectItem value="COMPLETED">Completed</SelectItem>
                <SelectItem value="CANCELLED">Cancelled</SelectItem>
              </SelectContent>
            </Select>

            {/* Priority Filter */}
            <Select
              value={priority}
              onValueChange={(value) => {
                setPriority(value as Priority | 'all');
                setPage(1);
              }}
            >
              <SelectTrigger className="w-[130px]">
                <SelectValue placeholder="Priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Priority</SelectItem>
                <SelectItem value="LOW">Low</SelectItem>
                <SelectItem value="MEDIUM">Medium</SelectItem>
                <SelectItem value="HIGH">High</SelectItem>
                <SelectItem value="CRITICAL">Critical</SelectItem>
              </SelectContent>
            </Select>

            {/* Clear Filters */}
            {hasActiveFilters && (
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                <X className="mr-1 h-4 w-4" />
                Clear
              </Button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Sort */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  <ArrowUpDown className="mr-2 h-4 w-4" />
                  Sort
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => toggleSort('createdAt')}>
                  Date Created {sortBy === 'createdAt' && (sortOrder === 'asc' ? '↑' : '↓')}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => toggleSort('updatedAt')}>
                  Last Updated {sortBy === 'updatedAt' && (sortOrder === 'asc' ? '↑' : '↓')}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => toggleSort('priority')}>
                  Priority {sortBy === 'priority' && (sortOrder === 'asc' ? '↑' : '↓')}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => toggleSort('status')}>
                  Status {sortBy === 'status' && (sortOrder === 'asc' ? '↑' : '↓')}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => toggleSort('title')}>
                  Title {sortBy === 'title' && (sortOrder === 'asc' ? '↑' : '↓')}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* View Toggle */}
            <div className="flex items-center rounded-md border">
              <Button
                variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
                size="sm"
                className="rounded-r-none"
                onClick={() => setViewMode('grid')}
              >
                <LayoutGrid className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'secondary' : 'ghost'}
                size="sm"
                className="rounded-l-none"
                onClick={() => setViewMode('list')}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>

            {/* Add Button */}
            {showAddButton && canCreate && (
              <Button asChild>
                <Link
                  href={`/activities/new${visionId ? `?visionId=${visionId}` : ''}${milestoneId ? `&milestoneId=${milestoneId}` : ''}`}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  New Activity
                </Link>
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Results Count */}
      <p className="text-sm text-muted-foreground">
        {total} activit{total !== 1 ? 'ies' : 'y'} found
      </p>

      {/* Activity List */}
      {activities.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Filter className="h-12 w-12 text-muted-foreground/50" />
            <h3 className="mt-4 text-lg font-semibold">No activities found</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              {hasActiveFilters
                ? 'Try adjusting your filters'
                : 'Get started by creating your first activity'}
            </p>
            {showAddButton && canCreate && !hasActiveFilters && (
              <Button asChild className="mt-4">
                <Link
                  href={`/activities/new${visionId ? `?visionId=${visionId}` : ''}`}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Create Activity
                </Link>
              </Button>
            )}
          </CardContent>
        </Card>
      ) : viewMode === 'grid' ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {activities.map((activity) => (
            <ActivityCard
              key={activity.id}
              activity={activity}
              showVision={!visionId}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {activities.map((activity) => (
            <ActivityCard
              key={activity.id}
              activity={activity}
              variant="compact"
              showVision={!visionId}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {total > 20 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <Button
            variant="outline"
            size="sm"
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {page} of {Math.ceil(total / 20)}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= Math.ceil(total / 20)}
            onClick={() => setPage(page + 1)}
          >
            Next
          </Button>
        </div>
      )}

      {/* Loading overlay */}
      {isLoading && activities.length > 0 && (
        <div className="fixed inset-0 bg-background/50 flex items-center justify-center z-50">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      )}
    </div>
  );
}
