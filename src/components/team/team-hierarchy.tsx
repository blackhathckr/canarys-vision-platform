'use client';

/**
 * TeamHierarchy Component
 *
 * Displays team hierarchy in a tree structure with expandable nodes.
 */

import { useState } from 'react';
import Link from 'next/link';
import {
  ChevronRight,
  ChevronDown,
  Users,
  FolderTree,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { type TeamNode } from '@/lib/utils/team-tree';

// Re-export for backwards compatibility
export { buildTeamTree, type TeamNode } from '@/lib/utils/team-tree';

interface TeamHierarchyProps {
  teams: TeamNode[];
  selectedTeamId?: string;
  onSelect?: (teamId: string) => void;
}

function TeamTreeNode({
  team,
  level = 0,
  selectedTeamId,
  onSelect,
}: {
  team: TeamNode;
  level?: number;
  selectedTeamId?: string;
  onSelect?: (teamId: string) => void;
}) {
  const [isExpanded, setIsExpanded] = useState(true);
  const hasChildren = team.subTeams && team.subTeams.length > 0;
  const isSelected = selectedTeamId === team.id;

  return (
    <div>
      <div
        className={cn(
          'group flex items-center gap-2 rounded-md px-2 py-1.5 transition-colors',
          isSelected
            ? 'bg-primary/10 text-primary'
            : 'hover:bg-muted'
        )}
        style={{ paddingLeft: `${level * 16 + 8}px` }}
      >
        {/* Expand/Collapse Button */}
        {hasChildren ? (
          <Button
            variant="ghost"
            size="icon"
            className="h-5 w-5 p-0"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {isExpanded ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </Button>
        ) : (
          <div className="h-5 w-5" />
        )}

        {/* Color Dot */}
        <div
          className="h-3 w-3 shrink-0 rounded-full"
          style={{ backgroundColor: team.color || '#6B7280' }}
        />

        {/* Team Name */}
        {onSelect ? (
          <button
            className="flex-1 truncate text-left text-sm font-medium"
            onClick={() => onSelect(team.id)}
          >
            {team.name}
          </button>
        ) : (
          <Link
            href={`/teams/${team.id}`}
            className="flex-1 truncate text-sm font-medium hover:underline"
          >
            {team.name}
          </Link>
        )}

        {/* Member Count */}
        <span className="flex items-center gap-1 text-xs text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100">
          <Users className="h-3 w-3" />
          {team._count.members}
        </span>
      </div>

      {/* Children */}
      {hasChildren && isExpanded && (
        <div>
          {team.subTeams!.map((subTeam) => (
            <TeamTreeNode
              key={subTeam.id}
              team={subTeam}
              level={level + 1}
              selectedTeamId={selectedTeamId}
              onSelect={onSelect}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function TeamHierarchy({
  teams,
  selectedTeamId,
  onSelect,
}: TeamHierarchyProps) {
  if (teams.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center">
        <FolderTree className="h-10 w-10 text-muted-foreground/50" />
        <p className="mt-2 text-sm text-muted-foreground">
          No teams found
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      {teams.map((team) => (
        <TeamTreeNode
          key={team.id}
          team={team}
          selectedTeamId={selectedTeamId}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}

