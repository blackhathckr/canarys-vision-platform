'use client';

/**
 * TeamCard Component
 *
 * Card component for displaying team overview in list views.
 */

import Link from 'next/link';
import {
  Users,
  FolderTree,
  Activity,
  ChevronRight,
  MoreHorizontal,
  Edit,
  Trash2,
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface TeamCardProps {
  team: {
    id: string;
    name: string;
    description: string | null;
    color: string | null;
    vision?: {
      id: string;
      title: string;
    } | null;
    parent?: {
      id: string;
      name: string;
    } | null;
    _count: {
      members: number;
      subTeams: number;
      activities: number;
    };
  };
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
}

export function TeamCard({ team, onEdit, onDelete }: TeamCardProps) {
  return (
    <Card className="group relative transition-all hover:shadow-md">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3">
            {/* Color Indicator */}
            <div
              className="mt-1 h-4 w-4 shrink-0 rounded-full"
              style={{ backgroundColor: team.color || '#6B7280' }}
            />
            <div className="space-y-1">
              <Link href={`/teams/${team.id}`}>
                <CardTitle className="text-lg transition-colors group-hover:text-primary">
                  {team.name}
                </CardTitle>
              </Link>
              {team.parent && (
                <CardDescription className="flex items-center gap-1">
                  <FolderTree className="h-3 w-3" />
                  Part of {team.parent.name}
                </CardDescription>
              )}
            </div>
          </div>
          {(onEdit || onDelete) && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreHorizontal className="h-4 w-4" />
                  <span className="sr-only">Actions</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                  <Link href={`/teams/${team.id}`}>
                    <Eye className="mr-2 h-4 w-4" />
                    View Details
                  </Link>
                </DropdownMenuItem>
                {onEdit && (
                  <DropdownMenuItem onClick={() => onEdit(team.id)}>
                    <Edit className="mr-2 h-4 w-4" />
                    Edit
                  </DropdownMenuItem>
                )}
                {onDelete && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => onDelete(team.id)}
                      className="text-destructive focus:text-destructive"
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Description */}
        {team.description && (
          <p className="line-clamp-2 text-sm text-muted-foreground">
            {team.description}
          </p>
        )}

        {/* Vision Badge */}
        {team.vision && (
          <Badge variant="secondary" className="gap-1">
            <Eye className="h-3 w-3" />
            {team.vision.title}
          </Badge>
        )}

        {/* Stats */}
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <Users className="h-4 w-4" />
            {team._count.members} member{team._count.members !== 1 ? 's' : ''}
          </span>
          <span className="flex items-center gap-1">
            <FolderTree className="h-4 w-4" />
            {team._count.subTeams} sub-team{team._count.subTeams !== 1 ? 's' : ''}
          </span>
          <span className="flex items-center gap-1">
            <Activity className="h-4 w-4" />
            {team._count.activities} activit
            {team._count.activities !== 1 ? 'ies' : 'y'}
          </span>
        </div>

        {/* Footer */}
        <div className="flex justify-end pt-2">
          <Link
            href={`/teams/${team.id}`}
            className="flex items-center text-sm font-medium text-primary transition-colors hover:underline"
          >
            View Team
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
