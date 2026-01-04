'use client';

/**
 * ReviewCard Component
 *
 * Card display for a review in list views.
 */

import Link from 'next/link';
import { format } from 'date-fns';
import {
  Calendar,
  FileText,
  Target,
  Users,
  CheckCircle2,
  Clock,
  AlertCircle,
  Eye,
  Edit,
} from 'lucide-react';

import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

interface ReviewCardProps {
  review: {
    id: string;
    title: string;
    reviewDate: string;
    period: string;
    summary: string | null;
    status: string;
    vision: {
      id: string;
      title: string;
    };
    milestone?: {
      id: string;
      title: string;
      label: string;
    } | null;
    team?: {
      id: string;
      name: string;
      color: string | null;
    } | null;
    _count: {
      features: number;
      challenges: number;
      documents: number;
    };
  };
  showVision?: boolean;
}

const statusConfig: Record<
  string,
  { label: string; color: string; icon: React.ReactNode }
> = {
  DRAFT: {
    label: 'Draft',
    color: 'bg-gray-100 text-gray-700',
    icon: <Edit className="h-3 w-3" />,
  },
  IN_REVIEW: {
    label: 'In Review',
    color: 'bg-yellow-100 text-yellow-700',
    icon: <Clock className="h-3 w-3" />,
  },
  APPROVED: {
    label: 'Approved',
    color: 'bg-blue-100 text-blue-700',
    icon: <CheckCircle2 className="h-3 w-3" />,
  },
  PUBLISHED: {
    label: 'Published',
    color: 'bg-green-100 text-green-700',
    icon: <Eye className="h-3 w-3" />,
  },
};

export function ReviewCard({ review, showVision = true }: ReviewCardProps) {
  const status = statusConfig[review.status] || statusConfig.DRAFT;

  return (
    <Link href={`/reviews/${review.id}`}>
      <Card className="h-full transition-all hover:shadow-md hover:border-primary/50">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <CardTitle className="text-lg line-clamp-1">{review.title}</CardTitle>
              <CardDescription className="flex items-center gap-2">
                <Calendar className="h-3 w-3" />
                {review.period}
              </CardDescription>
            </div>
            <Badge className={cn('gap-1', status.color)}>
              {status.icon}
              {status.label}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Summary */}
          {review.summary && (
            <p className="text-sm text-muted-foreground line-clamp-2">
              {review.summary}
            </p>
          )}

          {/* Vision & Milestone */}
          <div className="flex flex-wrap items-center gap-2">
            {showVision && (
              <Badge variant="secondary" className="gap-1">
                <Target className="h-3 w-3" />
                {review.vision.title}
              </Badge>
            )}
            {review.milestone && (
              <Badge variant="outline" className="gap-1">
                {review.milestone.label}
              </Badge>
            )}
            {review.team && (
              <Badge
                variant="outline"
                className="gap-1"
                style={{
                  borderColor: review.team.color || undefined,
                  color: review.team.color || undefined,
                }}
              >
                <Users className="h-3 w-3" />
                {review.team.name}
              </Badge>
            )}
          </div>

          {/* Stats */}
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <CheckCircle2 className="h-3 w-3" />
              {review._count.features} features
            </span>
            <span className="flex items-center gap-1">
              <AlertCircle className="h-3 w-3" />
              {review._count.challenges} challenges
            </span>
            <span className="flex items-center gap-1">
              <FileText className="h-3 w-3" />
              {review._count.documents} docs
            </span>
          </div>

          {/* Review Date */}
          <div className="flex items-center justify-between pt-2 border-t text-xs text-muted-foreground">
            <span>
              Review Date: {format(new Date(review.reviewDate), 'MMM d, yyyy')}
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

/**
 * ReviewCardCompact Component
 *
 * Compact version for inline displays.
 */
export function ReviewCardCompact({
  review,
}: {
  review: {
    id: string;
    title: string;
    period: string;
    status: string;
    reviewDate: string;
  };
}) {
  const status = statusConfig[review.status] || statusConfig.DRAFT;

  return (
    <Link href={`/reviews/${review.id}`}>
      <div className="flex items-center justify-between rounded-lg border p-3 transition-colors hover:bg-muted/50">
        <div className="min-w-0 flex-1">
          <p className="font-medium truncate">{review.title}</p>
          <p className="text-xs text-muted-foreground">{review.period}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">
            {format(new Date(review.reviewDate), 'MMM d')}
          </span>
          <Badge className={cn('text-xs', status.color)}>{status.label}</Badge>
        </div>
      </div>
    </Link>
  );
}
