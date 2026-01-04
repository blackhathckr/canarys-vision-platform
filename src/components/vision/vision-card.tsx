'use client';

/**
 * VisionCard Component
 *
 * Card component for displaying vision overview in list views.
 * Shows title, year span, progress, status, and quick stats.
 */

import Link from 'next/link';
import { format } from 'date-fns';
import {
  Calendar,
  Users,
  Target,
  Activity,
  ChevronRight,
  MoreHorizontal,
  Edit,
  Trash2,
  Archive,
  Eye,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

import type { VisionStatus } from '@/lib/validations/vision';

interface VisionCardProps {
  vision: {
    id: string;
    title: string;
    description: string | null;
    startYear: number;
    endYear: number;
    status: VisionStatus;
    progress: number;
    createdAt: string;
    createdBy: {
      id: string;
      firstName: string;
      lastName: string;
      avatar: string | null;
    };
    _count: {
      items: number;
      milestones: number;
      teams: number;
      activities: number;
    };
  };
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  onArchive?: (id: string) => void;
}

const statusColors: Record<VisionStatus, string> = {
  DRAFT: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100',
  ACTIVE: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100',
  ON_HOLD: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100',
  COMPLETED: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100',
  ARCHIVED: 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400',
};

const statusLabels: Record<VisionStatus, string> = {
  DRAFT: 'Draft',
  ACTIVE: 'Active',
  ON_HOLD: 'On Hold',
  COMPLETED: 'Completed',
  ARCHIVED: 'Archived',
};

export function VisionCard({
  vision,
  onEdit,
  onDelete,
  onArchive,
}: VisionCardProps) {
  const yearSpan = vision.endYear - vision.startYear + 1;
  const creatorInitials = `${vision.createdBy.firstName[0]}${vision.createdBy.lastName[0]}`;

  return (
    <Card className="group relative transition-all hover:shadow-md">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <Link href={`/visions/${vision.id}`}>
              <CardTitle className="text-xl transition-colors group-hover:text-primary">
                {vision.title}
              </CardTitle>
            </Link>
            <CardDescription className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              <span>
                {vision.startYear} - {vision.endYear} ({yearSpan} year
                {yearSpan !== 1 ? 's' : ''})
              </span>
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Badge className={statusColors[vision.status]} variant="secondary">
              {statusLabels[vision.status]}
            </Badge>
            {(onEdit || onDelete || onArchive) && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <MoreHorizontal className="h-4 w-4" />
                    <span className="sr-only">Actions</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem asChild>
                    <Link href={`/visions/${vision.id}`}>
                      <Eye className="mr-2 h-4 w-4" />
                      View Details
                    </Link>
                  </DropdownMenuItem>
                  {onEdit && (
                    <DropdownMenuItem onClick={() => onEdit(vision.id)}>
                      <Edit className="mr-2 h-4 w-4" />
                      Edit
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  {onArchive && vision.status !== 'ARCHIVED' && (
                    <DropdownMenuItem onClick={() => onArchive(vision.id)}>
                      <Archive className="mr-2 h-4 w-4" />
                      Archive
                    </DropdownMenuItem>
                  )}
                  {onDelete && (
                    <DropdownMenuItem
                      onClick={() => onDelete(vision.id)}
                      className="text-destructive focus:text-destructive"
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Description */}
        {vision.description && (
          <p className="line-clamp-2 text-sm text-muted-foreground">
            {vision.description}
          </p>
        )}

        {/* Progress */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Overall Progress</span>
            <span className="font-medium">{Math.round(vision.progress)}%</span>
          </div>
          <Progress value={vision.progress} className="h-2" />
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-3 rounded-lg bg-muted/50 p-3">
          <div className="text-center">
            <Target className="mx-auto h-4 w-4 text-muted-foreground" />
            <p className="mt-1 text-lg font-semibold">{vision._count.items}</p>
            <p className="text-xs text-muted-foreground">Items</p>
          </div>
          <div className="text-center">
            <Calendar className="mx-auto h-4 w-4 text-muted-foreground" />
            <p className="mt-1 text-lg font-semibold">
              {vision._count.milestones}
            </p>
            <p className="text-xs text-muted-foreground">Milestones</p>
          </div>
          <div className="text-center">
            <Users className="mx-auto h-4 w-4 text-muted-foreground" />
            <p className="mt-1 text-lg font-semibold">{vision._count.teams}</p>
            <p className="text-xs text-muted-foreground">Teams</p>
          </div>
          <div className="text-center">
            <Activity className="mx-auto h-4 w-4 text-muted-foreground" />
            <p className="mt-1 text-lg font-semibold">
              {vision._count.activities}
            </p>
            <p className="text-xs text-muted-foreground">Activities</p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-2">
            <Avatar className="h-6 w-6">
              <AvatarImage src={vision.createdBy.avatar || undefined} />
              <AvatarFallback className="text-xs">
                {creatorInitials}
              </AvatarFallback>
            </Avatar>
            <span className="text-xs text-muted-foreground">
              Created by {vision.createdBy.firstName} {vision.createdBy.lastName}
            </span>
          </div>
          <Link
            href={`/visions/${vision.id}`}
            className="flex items-center text-sm font-medium text-primary transition-colors hover:underline"
          >
            View
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
