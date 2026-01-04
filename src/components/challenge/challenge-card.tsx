'use client';

/**
 * ChallengeCard Component
 *
 * Displays a challenge card with severity, status, and key information.
 */

import Link from 'next/link';
import { format } from 'date-fns';
import {
  AlertTriangle,
  Target,
  FileText,
  MessageSquare,
  MoreHorizontal,
  Edit,
  Trash2,
  ExternalLink,
} from 'lucide-react';

import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  severityConfig,
  challengeStatusConfig,
  type Severity,
  type ChallengeStatus,
} from '@/lib/validations/challenge';

interface ChallengeCardProps {
  challenge: {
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
  };
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  variant?: 'default' | 'compact' | 'kanban';
  draggable?: boolean;
}

export function ChallengeCard({
  challenge,
  onEdit,
  onDelete,
  variant = 'default',
  draggable = false,
}: ChallengeCardProps) {
  const severity = severityConfig[challenge.severity as Severity];
  const status = challengeStatusConfig[challenge.status as ChallengeStatus];

  if (variant === 'kanban') {
    return (
      <Card
        className={cn(
          'cursor-pointer transition-all hover:shadow-md',
          draggable && 'cursor-grab active:cursor-grabbing'
        )}
      >
        <CardContent className="p-4">
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <Link
                href={`/challenges/${challenge.id}`}
                className="flex-1 hover:underline"
              >
                <h4 className="font-medium line-clamp-2">{challenge.title}</h4>
              </Link>
              <Badge className={cn('shrink-0', severity.bgColor, severity.color)}>
                {severity.label}
              </Badge>
            </div>

            <p className="text-sm text-muted-foreground line-clamp-2">
              {challenge.description}
            </p>

            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>
                {format(new Date(challenge.identifiedDate), 'MMM d, yyyy')}
              </span>
              {challenge._count && challenge._count.comments > 0 && (
                <span className="flex items-center gap-1">
                  <MessageSquare className="h-3 w-3" />
                  {challenge._count.comments}
                </span>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (variant === 'compact') {
    return (
      <div className="flex items-center justify-between rounded-lg border p-4">
        <div className="flex items-center gap-4">
          <div
            className={cn(
              'flex h-10 w-10 items-center justify-center rounded-full',
              severity.bgColor
            )}
          >
            <AlertTriangle className={cn('h-5 w-5', severity.color)} />
          </div>
          <div>
            <Link
              href={`/challenges/${challenge.id}`}
              className="font-medium hover:underline"
            >
              {challenge.title}
            </Link>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>
                {format(new Date(challenge.identifiedDate), 'MMM d, yyyy')}
              </span>
              {challenge.vision && (
                <>
                  <span>•</span>
                  <span>{challenge.vision.title}</span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Badge className={cn(status.bgColor, status.color)}>{status.label}</Badge>
          <Badge variant="outline" className={severity.borderColor}>
            {severity.label}
          </Badge>
        </div>
      </div>
    );
  }

  // Default variant
  return (
    <Card className="overflow-hidden transition-all hover:shadow-md">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <div
              className={cn(
                'flex h-10 w-10 items-center justify-center rounded-lg',
                severity.bgColor
              )}
            >
              <AlertTriangle className={cn('h-5 w-5', severity.color)} />
            </div>
            <div>
              <CardTitle className="text-lg">
                <Link
                  href={`/challenges/${challenge.id}`}
                  className="hover:underline"
                >
                  {challenge.title}
                </Link>
              </CardTitle>
              <div className="flex items-center gap-2 mt-1">
                <Badge className={cn(status.bgColor, status.color)}>
                  {status.label}
                </Badge>
                <Badge variant="outline" className={severity.borderColor}>
                  {severity.label}
                </Badge>
              </div>
            </div>
          </div>

          {(onEdit || onDelete) && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                  <Link href={`/challenges/${challenge.id}`}>
                    <ExternalLink className="mr-2 h-4 w-4" />
                    View Details
                  </Link>
                </DropdownMenuItem>
                {onEdit && (
                  <DropdownMenuItem onClick={() => onEdit(challenge.id)}>
                    <Edit className="mr-2 h-4 w-4" />
                    Edit
                  </DropdownMenuItem>
                )}
                {onDelete && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => onDelete(challenge.id)}
                      className="text-destructive"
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

      <CardContent>
        <p className="text-sm text-muted-foreground line-clamp-3 mb-4">
          {challenge.description}
        </p>

        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          <span>
            Identified: {format(new Date(challenge.identifiedDate), 'MMM d, yyyy')}
          </span>

          {challenge.resolvedDate && (
            <span>
              Resolved: {format(new Date(challenge.resolvedDate), 'MMM d, yyyy')}
            </span>
          )}
        </div>

        {/* Links */}
        <div className="flex flex-wrap items-center gap-2 mt-4">
          {challenge.vision && (
            <Link href={`/visions/${challenge.vision.id}`}>
              <Badge variant="secondary" className="gap-1 cursor-pointer">
                <Target className="h-3 w-3" />
                {challenge.vision.title}
              </Badge>
            </Link>
          )}
          {challenge.review && (
            <Link href={`/reviews/${challenge.review.id}`}>
              <Badge variant="outline" className="gap-1 cursor-pointer">
                <FileText className="h-3 w-3" />
                {challenge.review.period}
              </Badge>
            </Link>
          )}
        </div>

        {/* Stats */}
        {challenge._count && (
          <div className="flex items-center gap-4 mt-4 pt-4 border-t text-sm text-muted-foreground">
            {challenge._count.comments > 0 && (
              <span className="flex items-center gap-1">
                <MessageSquare className="h-4 w-4" />
                {challenge._count.comments} comments
              </span>
            )}
            {challenge._count.fishboneItems > 0 && (
              <span className="flex items-center gap-1">
                Linked to {challenge._count.fishboneItems} fishbone items
              </span>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/**
 * Compact Challenge Card for lists
 */
export function ChallengeCardCompact({
  challenge,
}: {
  challenge: ChallengeCardProps['challenge'];
}) {
  return <ChallengeCard challenge={challenge} variant="compact" />;
}
