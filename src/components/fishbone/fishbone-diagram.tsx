'use client';

/**
 * FishboneDiagram Component
 *
 * Visual representation of an Ishikawa (fishbone) diagram.
 * Displays the problem statement (head) and categories with causes (bones).
 */

import { useRef } from 'react';
import Link from 'next/link';
import { AlertTriangle } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

interface FishboneItem {
  id: string;
  cause: string;
  subCause?: string | null;
  order: number;
  challenge?: {
    id: string;
    title: string;
    severity: string;
    status: string;
  } | null;
}

interface FishboneCategory {
  id: string;
  name: string;
  color: string | null;
  order: number;
  items: FishboneItem[];
}

interface FishboneDiagramProps {
  title: string;
  problem: string;
  categories: FishboneCategory[];
  className?: string;
}

export function FishboneDiagram({
  title,
  problem,
  categories,
  className,
}: FishboneDiagramProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // Split categories into top and bottom
  const topCategories = categories.filter((_, i) => i % 2 === 0);
  const bottomCategories = categories.filter((_, i) => i % 2 === 1);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'CRITICAL':
        return 'bg-red-100 text-red-700 border-red-300';
      case 'HIGH':
        return 'bg-orange-100 text-orange-700 border-orange-300';
      case 'MEDIUM':
        return 'bg-yellow-100 text-yellow-700 border-yellow-300';
      case 'LOW':
        return 'bg-green-100 text-green-700 border-green-300';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-300';
    }
  };

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative w-full min-h-[500px] overflow-x-auto bg-gradient-to-r from-muted/30 to-muted/10 rounded-lg p-8',
        className
      )}
    >
      {/* Title */}
      <div className="text-center mb-8">
        <h3 className="text-xl font-bold">{title}</h3>
      </div>

      {/* Diagram Container */}
      <div className="relative flex items-center min-w-[800px]">
        {/* Categories Area */}
        <div className="flex-1 relative">
          {/* Top Categories */}
          <div className="flex justify-around mb-4">
            {topCategories.map((category) => (
              <CategoryBone
                key={category.id}
                category={category}
                position="top"
                getSeverityColor={getSeverityColor}
              />
            ))}
          </div>

          {/* Main Spine */}
          <div className="relative h-2 bg-gray-400 rounded-full mx-4">
            {/* Spine arrow */}
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-0 h-0 border-l-[16px] border-l-gray-400 border-y-[8px] border-y-transparent" />
          </div>

          {/* Bottom Categories */}
          <div className="flex justify-around mt-4">
            {bottomCategories.map((category) => (
              <CategoryBone
                key={category.id}
                category={category}
                position="bottom"
                getSeverityColor={getSeverityColor}
              />
            ))}
          </div>
        </div>

        {/* Fish Head (Problem Statement) */}
        <div className="flex-shrink-0 ml-4">
          <div className="relative">
            {/* Head shape */}
            <div className="w-48 h-32 bg-primary/10 border-2 border-primary rounded-r-full flex items-center justify-center p-4">
              <div className="text-center">
                <AlertTriangle className="h-6 w-6 text-primary mx-auto mb-2" />
                <p className="text-sm font-medium text-primary line-clamp-3">
                  {problem}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-8 flex items-center justify-center gap-4 text-sm text-muted-foreground">
        <span>Categories:</span>
        {categories.map((cat) => (
          <div key={cat.id} className="flex items-center gap-1">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: cat.color || '#6B7280' }}
            />
            <span>{cat.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * CategoryBone Component
 *
 * Represents a single category "bone" extending from the spine.
 */
function CategoryBone({
  category,
  position,
  getSeverityColor,
}: {
  category: FishboneCategory;
  position: 'top' | 'bottom';
  getSeverityColor: (severity: string) => string;
}) {
  const isTop = position === 'top';

  return (
    <div
      className={cn(
        'flex flex-col items-center w-40',
        isTop ? 'mb-2' : 'mt-2'
      )}
    >
      {/* Category items (causes) */}
      {isTop && (
        <div className="space-y-2 mb-2">
          {category.items.map((item) => (
            <CauseItem
              key={item.id}
              item={item}
              color={category.color}
              getSeverityColor={getSeverityColor}
            />
          ))}
        </div>
      )}

      {/* Category label */}
      <div
        className="px-3 py-1 rounded-full text-sm font-medium text-white"
        style={{ backgroundColor: category.color || '#6B7280' }}
      >
        {category.name}
      </div>

      {/* Bone line */}
      <div
        className={cn(
          'w-0.5 bg-gray-300',
          isTop ? 'h-8 -mb-2' : 'h-8 -mt-2'
        )}
        style={{ backgroundColor: category.color || '#6B7280' }}
      />

      {/* Category items for bottom */}
      {!isTop && (
        <div className="space-y-2 mt-2">
          {category.items.map((item) => (
            <CauseItem
              key={item.id}
              item={item}
              color={category.color}
              getSeverityColor={getSeverityColor}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * CauseItem Component
 *
 * Represents a single cause (fishbone item).
 */
function CauseItem({
  item,
  color,
  getSeverityColor,
}: {
  item: FishboneItem;
  color: string | null;
  getSeverityColor: (severity: string) => string;
}) {
  return (
    <div className="group relative">
      <div
        className={cn(
          'px-2 py-1 rounded text-xs bg-white border shadow-sm',
          'hover:shadow-md transition-shadow cursor-default',
          'max-w-[150px]'
        )}
        style={{ borderLeftColor: color || '#6B7280', borderLeftWidth: '3px' }}
      >
        <p className="font-medium truncate">{item.cause}</p>
        {item.subCause && (
          <p className="text-muted-foreground truncate text-[10px]">
            {item.subCause}
          </p>
        )}
        {item.challenge && (
          <Link href={`/challenges/${item.challenge.id}`}>
            <Badge
              variant="outline"
              className={cn(
                'mt-1 text-[10px] cursor-pointer',
                getSeverityColor(item.challenge.severity)
              )}
            >
              {item.challenge.title}
            </Badge>
          </Link>
        )}
      </div>

      {/* Tooltip on hover */}
      <div className="absolute z-10 hidden group-hover:block bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 bg-popover border rounded-md shadow-lg">
        <p className="font-medium text-sm">{item.cause}</p>
        {item.subCause && (
          <p className="text-xs text-muted-foreground mt-1">{item.subCause}</p>
        )}
      </div>
    </div>
  );
}

/**
 * FishboneDiagramCompact Component
 *
 * Simplified version for previews/cards.
 */
export function FishboneDiagramCompact({
  title,
  problem,
  categoriesCount,
  itemsCount,
}: {
  title: string;
  problem: string;
  categoriesCount: number;
  itemsCount: number;
}) {
  return (
    <div className="bg-muted/30 rounded-lg p-4">
      <div className="flex items-center gap-4">
        {/* Mini fishbone icon */}
        <div className="flex-shrink-0">
          <div className="relative w-24 h-12">
            {/* Simplified fishbone */}
            <div className="absolute top-1/2 left-0 right-4 h-1 bg-gray-300 -translate-y-1/2" />
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
              <AlertTriangle className="h-4 w-4 text-primary" />
            </div>
            {/* Bones */}
            <div className="absolute left-2 top-0 w-0.5 h-3 bg-gray-300" />
            <div className="absolute left-8 top-0 w-0.5 h-3 bg-gray-300" />
            <div className="absolute left-14 top-0 w-0.5 h-3 bg-gray-300" />
            <div className="absolute left-2 bottom-0 w-0.5 h-3 bg-gray-300" />
            <div className="absolute left-8 bottom-0 w-0.5 h-3 bg-gray-300" />
            <div className="absolute left-14 bottom-0 w-0.5 h-3 bg-gray-300" />
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <h4 className="font-medium truncate">{title}</h4>
          <p className="text-sm text-muted-foreground line-clamp-1">{problem}</p>
          <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
            <span>{categoriesCount} categories</span>
            <span>•</span>
            <span>{itemsCount} causes</span>
          </div>
        </div>
      </div>
    </div>
  );
}
