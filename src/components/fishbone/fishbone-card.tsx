'use client';

/**
 * FishboneCard Component
 *
 * Card display for fishbone diagrams in list views.
 */

import Link from 'next/link';
import { format } from 'date-fns';
import {
  AlertTriangle,
  FileText,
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
import { FishboneDiagramCompact } from './fishbone-diagram';

interface FishboneCategory {
  id: string;
  name: string;
  color: string | null;
  order: number;
  _count?: {
    items: number;
  };
}

interface FishboneCardProps {
  diagram: {
    id: string;
    title: string;
    problem: string;
    createdAt: string;
    updatedAt: string;
    review?: {
      id: string;
      title: string;
      period: string;
    } | null;
    categories: FishboneCategory[];
    _count?: {
      categories: number;
    };
  };
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
}

export function FishboneCard({ diagram, onEdit, onDelete }: FishboneCardProps) {
  const totalItems = diagram.categories.reduce(
    (sum, cat) => sum + (cat._count?.items || 0),
    0
  );

  return (
    <Card className="overflow-hidden transition-all hover:shadow-md">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <AlertTriangle className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-lg">
                <Link
                  href={`/fishbone/${diagram.id}`}
                  className="hover:underline"
                >
                  {diagram.title}
                </Link>
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                {format(new Date(diagram.createdAt), 'MMM d, yyyy')}
              </p>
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
                  <Link href={`/fishbone/${diagram.id}`}>
                    <ExternalLink className="mr-2 h-4 w-4" />
                    View Diagram
                  </Link>
                </DropdownMenuItem>
                {onEdit && (
                  <DropdownMenuItem onClick={() => onEdit(diagram.id)}>
                    <Edit className="mr-2 h-4 w-4" />
                    Edit
                  </DropdownMenuItem>
                )}
                {onDelete && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => onDelete(diagram.id)}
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
        {/* Preview */}
        <FishboneDiagramCompact
          title={diagram.title}
          problem={diagram.problem}
          categoriesCount={diagram.categories.length}
          itemsCount={totalItems}
        />

        {/* Categories */}
        <div className="flex flex-wrap gap-2 mt-4">
          {diagram.categories.slice(0, 6).map((cat) => (
            <div
              key={cat.id}
              className="flex items-center gap-1 text-xs"
            >
              <div
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: cat.color || '#6B7280' }}
              />
              <span className="text-muted-foreground">
                {cat.name} ({cat._count?.items || 0})
              </span>
            </div>
          ))}
        </div>

        {/* Review Link */}
        {diagram.review && (
          <div className="mt-4 pt-4 border-t">
            <Link href={`/reviews/${diagram.review.id}`}>
              <Badge variant="outline" className="gap-1 cursor-pointer">
                <FileText className="h-3 w-3" />
                {diagram.review.period}
              </Badge>
            </Link>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/**
 * FishboneCardCompact Component
 *
 * Compact version for inline lists.
 */
export function FishboneCardCompact({
  diagram,
}: {
  diagram: FishboneCardProps['diagram'];
}) {
  const totalItems = diagram.categories.reduce(
    (sum, cat) => sum + (cat._count?.items || 0),
    0
  );

  return (
    <div className="flex items-center justify-between rounded-lg border p-4">
      <div className="flex items-center gap-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
          <AlertTriangle className="h-5 w-5 text-primary" />
        </div>
        <div>
          <Link
            href={`/fishbone/${diagram.id}`}
            className="font-medium hover:underline"
          >
            {diagram.title}
          </Link>
          <p className="text-sm text-muted-foreground line-clamp-1">
            {diagram.problem}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-4 text-sm text-muted-foreground">
        <span>{diagram.categories.length} categories</span>
        <span>{totalItems} causes</span>
      </div>
    </div>
  );
}
