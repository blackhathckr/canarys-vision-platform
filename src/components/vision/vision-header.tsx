'use client';

/**
 * VisionHeader Component
 *
 * Header section for vision detail page with title, status, and actions.
 */

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { toast } from 'sonner';
import {
  Calendar,
  Trash2,
  Archive,
  MoreVertical,
  ArrowLeft,
  Target,
  Users,
  Activity,
  FileText,
  Map,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { VisionProgress } from './vision-progress';
import { EditVisionDialog } from './edit-vision-dialog';

import type { VisionStatus } from '@/lib/validations/vision';

interface VisionHeaderProps {
  vision: {
    id: string;
    title: string;
    description: string | null;
    startYear: number;
    endYear: number;
    status: VisionStatus;
    progress: number;
    createdAt: string;
    updatedAt: string;
    createdBy: {
      id: string;
      firstName: string;
      lastName: string;
      email: string;
      avatar: string | null;
    };
    _count: {
      items: number;
      milestones: number;
      teams: number;
      activities: number;
      reviews: number;
      documents: number;
    };
  };
  canEdit: boolean;
  canDelete: boolean;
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

export function VisionHeader({ vision, canEdit, canDelete }: VisionHeaderProps) {
  const router = useRouter();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const yearSpan = vision.endYear - vision.startYear + 1;
  const creatorInitials = `${vision.createdBy.firstName[0]}${vision.createdBy.lastName[0]}`;

  const handleArchive = async () => {
    try {
      const response = await fetch(`/api/visions/${vision.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to archive vision');
      }

      toast.success('Vision archived successfully');
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to archive vision');
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const response = await fetch(`/api/visions/${vision.id}?hard=true`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to delete vision');
      }

      toast.success('Vision deleted successfully');
      router.push('/visions');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to delete vision');
    } finally {
      setIsDeleting(false);
      setShowDeleteDialog(false);
    }
  };

  return (
    <>
      <div className="space-y-6">
        {/* Back Button */}
        <Button variant="ghost" size="sm" onClick={() => router.push('/visions')}>
          <ArrowLeft className="mr-1 h-4 w-4" />
          Back to Visions
        </Button>

        {/* Header */}
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold tracking-tight">{vision.title}</h1>
              <Badge className={statusColors[vision.status]} variant="secondary">
                {statusLabels[vision.status]}
              </Badge>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                {vision.startYear} - {vision.endYear} ({yearSpan} year
                {yearSpan !== 1 ? 's' : ''})
              </span>
              <span>Created {format(new Date(vision.createdAt), 'MMM d, yyyy')}</span>
            </div>

            {vision.description && (
              <p className="max-w-3xl text-muted-foreground">{vision.description}</p>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={() => router.push(`/visions/${vision.id}/roadmap`)}
            >
              <Map className="mr-2 h-4 w-4" />
              Roadmap
            </Button>
            {canEdit && (
              <EditVisionDialog
                vision={{
                  id: vision.id,
                  title: vision.title,
                  description: vision.description,
                  startYear: vision.startYear,
                  endYear: vision.endYear,
                  status: vision.status,
                }}
              />
            )}

            {(canEdit || canDelete) && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {canEdit && vision.status !== 'ARCHIVED' && (
                    <DropdownMenuItem onClick={handleArchive}>
                      <Archive className="mr-2 h-4 w-4" />
                      Archive Vision
                    </DropdownMenuItem>
                  )}
                  {canDelete && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => setShowDeleteDialog(true)}
                        className="text-destructive focus:text-destructive"
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete Permanently
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>

        {/* Progress */}
        <div className="max-w-md">
          <VisionProgress progress={vision.progress} size="lg" />
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-6">
          <div className="rounded-lg border bg-card p-4 text-center">
            <Target className="mx-auto h-5 w-5 text-muted-foreground" />
            <p className="mt-2 text-2xl font-bold">{vision._count.items}</p>
            <p className="text-xs text-muted-foreground">Vision Items</p>
          </div>
          <div className="rounded-lg border bg-card p-4 text-center">
            <Calendar className="mx-auto h-5 w-5 text-muted-foreground" />
            <p className="mt-2 text-2xl font-bold">{vision._count.milestones}</p>
            <p className="text-xs text-muted-foreground">Milestones</p>
          </div>
          <div className="rounded-lg border bg-card p-4 text-center">
            <Users className="mx-auto h-5 w-5 text-muted-foreground" />
            <p className="mt-2 text-2xl font-bold">{vision._count.teams}</p>
            <p className="text-xs text-muted-foreground">Teams</p>
          </div>
          <div className="rounded-lg border bg-card p-4 text-center">
            <Activity className="mx-auto h-5 w-5 text-muted-foreground" />
            <p className="mt-2 text-2xl font-bold">{vision._count.activities}</p>
            <p className="text-xs text-muted-foreground">Activities</p>
          </div>
          <div className="rounded-lg border bg-card p-4 text-center">
            <FileText className="mx-auto h-5 w-5 text-muted-foreground" />
            <p className="mt-2 text-2xl font-bold">{vision._count.reviews}</p>
            <p className="text-xs text-muted-foreground">Reviews</p>
          </div>
          <div className="rounded-lg border bg-card p-4 text-center">
            <FileText className="mx-auto h-5 w-5 text-muted-foreground" />
            <p className="mt-2 text-2xl font-bold">{vision._count.documents}</p>
            <p className="text-xs text-muted-foreground">Documents</p>
          </div>
        </div>

        {/* Creator Info */}
        <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-4">
          <Avatar>
            <AvatarImage src={vision.createdBy.avatar || undefined} />
            <AvatarFallback>{creatorInitials}</AvatarFallback>
          </Avatar>
          <div>
            <p className="font-medium">
              {vision.createdBy.firstName} {vision.createdBy.lastName}
            </p>
            <p className="text-sm text-muted-foreground">Vision Creator</p>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Vision Permanently?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the vision
              &ldquo;{vision.title}&rdquo; and all its associated data including
              milestones, items, activities, and documents.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? 'Deleting...' : 'Delete Permanently'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
