'use client';

/**
 * ChallengeBoard Component
 *
 * Kanban-style board for managing challenges by status.
 */

import { useState, useCallback } from 'react';
import { toast } from 'sonner';
import { Plus, AlertTriangle } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { ChallengeCard } from './challenge-card';
import {
  challengeStatusConfig,
  type ChallengeStatus,
} from '@/lib/validations/challenge';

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

interface ChallengeBoardProps {
  challenges: Challenge[];
  onStatusChange?: (challengeId: string, newStatus: ChallengeStatus) => Promise<void>;
  onAddChallenge?: () => void;
}

const statusColumns: ChallengeStatus[] = [
  'OPEN',
  'IN_PROGRESS',
  'RESOLVED',
  'CLOSED',
  'DEFERRED',
];

export function ChallengeBoard({
  challenges,
  onStatusChange,
  onAddChallenge,
}: ChallengeBoardProps) {
  const [isUpdating, setIsUpdating] = useState<string | null>(null);
  const [draggedChallenge, setDraggedChallenge] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<ChallengeStatus | null>(null);

  // Group challenges by status
  const challengesByStatus = statusColumns.reduce(
    (acc, status) => {
      acc[status] = challenges.filter((c) => c.status === status);
      return acc;
    },
    {} as Record<ChallengeStatus, Challenge[]>
  );

  const handleDragStart = useCallback(
    (e: React.DragEvent, challengeId: string) => {
      setDraggedChallenge(challengeId);
      e.dataTransfer.setData('challengeId', challengeId);
      e.dataTransfer.effectAllowed = 'move';
    },
    []
  );

  const handleDragOver = useCallback(
    (e: React.DragEvent, status: ChallengeStatus) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      setDragOverColumn(status);
    },
    []
  );

  const handleDragLeave = useCallback(() => {
    setDragOverColumn(null);
  }, []);

  const handleDrop = useCallback(
    async (e: React.DragEvent, newStatus: ChallengeStatus) => {
      e.preventDefault();
      setDragOverColumn(null);

      const challengeId = e.dataTransfer.getData('challengeId');
      if (!challengeId || !onStatusChange) return;

      const challenge = challenges.find((c) => c.id === challengeId);
      if (!challenge || challenge.status === newStatus) {
        setDraggedChallenge(null);
        return;
      }

      setIsUpdating(challengeId);

      try {
        await onStatusChange(challengeId, newStatus);
      } catch (error) {
        console.error('Failed to update challenge status:', error);
        toast.error('Failed to update challenge status');
      } finally {
        setIsUpdating(null);
        setDraggedChallenge(null);
      }
    },
    [challenges, onStatusChange]
  );

  const handleDragEnd = useCallback(() => {
    setDraggedChallenge(null);
    setDragOverColumn(null);
  }, []);

  return (
    <ScrollArea className="w-full">
      <div className="flex gap-4 pb-4 min-w-max">
        {statusColumns.map((status) => {
          const config = challengeStatusConfig[status];
          const columnChallenges = challengesByStatus[status];

          return (
            <div
              key={status}
              className={cn(
                'flex flex-col w-80 shrink-0 rounded-lg border bg-muted/30',
                dragOverColumn === status && 'ring-2 ring-primary ring-offset-2'
              )}
              onDragOver={(e) => handleDragOver(e, status)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, status)}
            >
              {/* Column Header */}
              <div className="flex items-center justify-between p-4 border-b">
                <div className="flex items-center gap-2">
                  <Badge className={cn(config.bgColor, config.color)}>
                    {config.label}
                  </Badge>
                  <span className="text-sm text-muted-foreground">
                    ({columnChallenges.length})
                  </span>
                </div>
                {status === 'OPEN' && onAddChallenge && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={onAddChallenge}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                )}
              </div>

              {/* Column Content */}
              <ScrollArea className="flex-1 p-2">
                <div className="flex flex-col gap-2 min-h-[200px]">
                  {columnChallenges.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-8 text-center">
                      <AlertTriangle className="h-8 w-8 text-muted-foreground/30" />
                      <p className="mt-2 text-sm text-muted-foreground">
                        No challenges
                      </p>
                    </div>
                  ) : (
                    columnChallenges.map((challenge) => (
                      <div
                        key={challenge.id}
                        draggable={!!onStatusChange}
                        onDragStart={(e) => handleDragStart(e, challenge.id)}
                        onDragEnd={handleDragEnd}
                        className={cn(
                          'transition-opacity',
                          draggedChallenge === challenge.id && 'opacity-50',
                          isUpdating === challenge.id && 'opacity-50 pointer-events-none'
                        )}
                      >
                        <ChallengeCard
                          challenge={challenge}
                          variant="kanban"
                          draggable={!!onStatusChange}
                        />
                      </div>
                    ))
                  )}
                </div>
              </ScrollArea>
            </div>
          );
        })}
      </div>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
}

/**
 * Wrapper component that manages state and API calls
 */
export function ChallengeBoardWithState({
  initialChallenges,
  canEdit = false,
}: {
  initialChallenges: Challenge[];
  canEdit?: boolean;
}) {
  const [challenges, setChallenges] = useState<Challenge[]>(initialChallenges);

  const handleStatusChange = async (
    challengeId: string,
    newStatus: ChallengeStatus
  ) => {
    // Optimistic update
    setChallenges((prev) =>
      prev.map((c) =>
        c.id === challengeId
          ? {
              ...c,
              status: newStatus,
              resolvedDate:
                newStatus === 'RESOLVED' || newStatus === 'CLOSED'
                  ? new Date().toISOString()
                  : c.resolvedDate,
            }
          : c
      )
    );

    // API call
    const response = await fetch(`/api/challenges/${challengeId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus }),
    });

    if (!response.ok) {
      // Revert on error
      setChallenges(initialChallenges);
      throw new Error('Failed to update status');
    }

    toast.success('Challenge status updated');
  };

  return (
    <ChallengeBoard
      challenges={challenges}
      onStatusChange={canEdit ? handleStatusChange : undefined}
    />
  );
}
