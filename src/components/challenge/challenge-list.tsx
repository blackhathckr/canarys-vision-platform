'use client';

/**
 * ChallengeList Component
 *
 * Displays a list of challenges with filtering and sorting.
 */

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { AlertTriangle, Trash2 } from 'lucide-react';

import { ChallengeCard, ChallengeCardCompact } from './challenge-card';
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

interface Challenge {
  id: string;
  title: string;
  description: string;
  severity: string;
  status: string;
  identifiedDate: string;
  resolvedDate?: string | null;
  vision?: {
    id: string;
    title: string;
  } | null;
  review?: {
    id: string;
    title: string;
    period: string;
  } | null;
  _count?: {
    comments: number;
    fishboneItems: number;
  };
}

interface ChallengeListProps {
  challenges: Challenge[];
  canEdit?: boolean;
  canDelete?: boolean;
  variant?: 'default' | 'compact';
  emptyMessage?: string;
}

export function ChallengeList({
  challenges,
  canEdit = false,
  canDelete = false,
  variant = 'default',
  emptyMessage = 'No challenges found',
}: ChallengeListProps) {
  const router = useRouter();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleEdit = (id: string) => {
    router.push(`/challenges/${id}/edit`);
  };

  const handleDelete = async () => {
    if (!deleteId) return;

    setIsDeleting(true);

    try {
      const response = await fetch(`/api/challenges/${deleteId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete challenge');
      }

      toast.success('Challenge deleted successfully');
      router.refresh();
    } catch (error) {
      toast.error('Failed to delete challenge');
      console.error('Error deleting challenge:', error);
    } finally {
      setIsDeleting(false);
      setDeleteId(null);
    }
  };

  if (challenges.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <AlertTriangle className="h-12 w-12 text-muted-foreground/50" />
        <h3 className="mt-4 text-lg font-semibold">No challenges</h3>
        <p className="mt-2 text-sm text-muted-foreground">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <>
      <div
        className={
          variant === 'compact'
            ? 'space-y-2'
            : 'grid gap-6 md:grid-cols-2 lg:grid-cols-3'
        }
      >
        {challenges.map((challenge) =>
          variant === 'compact' ? (
            <ChallengeCardCompact key={challenge.id} challenge={challenge} />
          ) : (
            <ChallengeCard
              key={challenge.id}
              challenge={challenge}
              onEdit={canEdit ? handleEdit : undefined}
              onDelete={canDelete ? setDeleteId : undefined}
            />
          )
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Trash2 className="h-5 w-5 text-destructive" />
              Delete Challenge
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this challenge? This action cannot
              be undone and will remove all associated data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

/**
 * ChallengeStats Component
 *
 * Shows challenge statistics by severity and status
 */
export function ChallengeStats({ challenges }: { challenges: Challenge[] }) {
  const bySeverity = {
    CRITICAL: challenges.filter((c) => c.severity === 'CRITICAL').length,
    HIGH: challenges.filter((c) => c.severity === 'HIGH').length,
    MEDIUM: challenges.filter((c) => c.severity === 'MEDIUM').length,
    LOW: challenges.filter((c) => c.severity === 'LOW').length,
  };

  const byStatus = {
    OPEN: challenges.filter((c) => c.status === 'OPEN').length,
    IN_PROGRESS: challenges.filter((c) => c.status === 'IN_PROGRESS').length,
    RESOLVED: challenges.filter((c) => c.status === 'RESOLVED').length,
    CLOSED: challenges.filter((c) => c.status === 'CLOSED').length,
    DEFERRED: challenges.filter((c) => c.status === 'DEFERRED').length,
  };

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {/* By Severity */}
      <div className="rounded-lg border p-4">
        <h4 className="font-medium mb-3">By Severity</h4>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm text-red-600">Critical</span>
            <span className="font-medium">{bySeverity.CRITICAL}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-orange-600">High</span>
            <span className="font-medium">{bySeverity.HIGH}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-yellow-600">Medium</span>
            <span className="font-medium">{bySeverity.MEDIUM}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-green-600">Low</span>
            <span className="font-medium">{bySeverity.LOW}</span>
          </div>
        </div>
      </div>

      {/* By Status */}
      <div className="rounded-lg border p-4">
        <h4 className="font-medium mb-3">By Status</h4>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm text-blue-600">Open</span>
            <span className="font-medium">{byStatus.OPEN}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-yellow-600">In Progress</span>
            <span className="font-medium">{byStatus.IN_PROGRESS}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-green-600">Resolved</span>
            <span className="font-medium">{byStatus.RESOLVED}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Closed</span>
            <span className="font-medium">{byStatus.CLOSED}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-purple-600">Deferred</span>
            <span className="font-medium">{byStatus.DEFERRED}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
