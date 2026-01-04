'use client';

/**
 * VisionTeamsList Component
 *
 * Displays and manages teams assigned to a vision.
 */

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import {
  Plus,
  Users,
  FolderTree,
  MoreHorizontal,
  Trash2,
  ExternalLink,
  Loader2,
  X,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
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
import { Input } from '@/components/ui/input';
import { TeamCard } from '@/components/team/team-card';

interface Team {
  id: string;
  name: string;
  description: string | null;
  color: string | null;
  _count: {
    members: number;
  };
}

interface AvailableTeam {
  id: string;
  name: string;
  description: string | null;
  color: string | null;
  _count: {
    members: number;
    subTeams: number;
    activities: number;
  };
}

interface VisionTeamsListProps {
  visionId: string;
  teams: Team[];
  canEdit: boolean;
}

export function VisionTeamsList({
  visionId,
  teams: initialTeams,
  canEdit,
}: VisionTeamsListProps) {
  const router = useRouter();
  const [teams] = useState<Team[]>(initialTeams);
  const [isLoading, setIsLoading] = useState(false);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [removingTeam, setRemovingTeam] = useState<Team | null>(null);
  const [availableTeams, setAvailableTeams] = useState<AvailableTeam[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTeamIds, setSelectedTeamIds] = useState<Set<string>>(new Set());

  // Fetch available teams when add dialog opens
  useEffect(() => {
    if (showAddDialog) {
      const fetchTeams = async () => {
        try {
          const response = await fetch('/api/teams?limit=100');
          if (response.ok) {
            const data = await response.json();
            // Filter out teams already assigned to this vision
            const assignedIds = new Set(teams.map((t) => t.id));
            const filtered = data.teams.filter(
              (t: AvailableTeam) => !assignedIds.has(t.id)
            );
            setAvailableTeams(filtered);
          }
        } catch (error) {
          console.error('Error fetching teams:', error);
        }
      };

      fetchTeams();
    }
  }, [showAddDialog, teams]);

  const filteredTeams = availableTeams.filter(
    (team) =>
      team.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (team.description &&
        team.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleToggleTeam = (teamId: string) => {
    setSelectedTeamIds((prev) => {
      const next = new Set(prev);
      if (next.has(teamId)) {
        next.delete(teamId);
      } else {
        next.add(teamId);
      }
      return next;
    });
  };

  const handleAssignTeams = async () => {
    if (selectedTeamIds.size === 0) {
      toast.error('Please select at least one team');
      return;
    }

    setIsLoading(true);
    try {
      // Update each team to assign to this vision
      const promises = Array.from(selectedTeamIds).map((teamId) =>
        fetch(`/api/teams/${teamId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ visionId }),
        })
      );

      const results = await Promise.all(promises);
      const allSuccessful = results.every((r) => r.ok);

      if (!allSuccessful) {
        throw new Error('Failed to assign some teams');
      }

      toast.success(
        `${selectedTeamIds.size} team${selectedTeamIds.size > 1 ? 's' : ''} assigned to vision`
      );
      setShowAddDialog(false);
      setSelectedTeamIds(new Set());
      setSearchQuery('');
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Failed to assign teams'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveTeam = async () => {
    if (!removingTeam) return;

    setIsLoading(true);
    try {
      const response = await fetch(`/api/teams/${removingTeam.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ visionId: null }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to remove team');
      }

      toast.success('Team removed from vision');
      setRemovingTeam(null);
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Failed to remove team'
      );
    } finally {
      setIsLoading(false);
    }
  };

  if (teams.length === 0 && !canEdit) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <Users className="h-12 w-12 text-muted-foreground/50" />
          <h3 className="mt-4 text-lg font-semibold">No teams assigned</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            No teams are currently assigned to this vision.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header with Add Button */}
      {canEdit && (
        <div className="flex justify-between items-center">
          <div>
            <h3 className="font-semibold">Assigned Teams</h3>
            <p className="text-sm text-muted-foreground">
              {teams.length} team{teams.length !== 1 ? 's' : ''} working on this
              vision
            </p>
          </div>
          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Assign Team
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Assign Teams to Vision</DialogTitle>
                <DialogDescription>
                  Select teams to assign to this vision. Teams can collaborate
                  on activities and milestones.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                {/* Search */}
                <div className="relative">
                  <Input
                    placeholder="Search teams..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  {searchQuery && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-1 top-1/2 h-6 w-6 -translate-y-1/2"
                      onClick={() => setSearchQuery('')}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>

                {/* Selected count */}
                {selectedTeamIds.size > 0 && (
                  <p className="text-sm text-muted-foreground">
                    {selectedTeamIds.size} team
                    {selectedTeamIds.size > 1 ? 's' : ''} selected
                  </p>
                )}

                {/* Team List */}
                <div className="max-h-[300px] overflow-y-auto space-y-2">
                  {filteredTeams.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-8">
                      {searchQuery
                        ? 'No teams found matching your search'
                        : 'All teams are already assigned to this vision'}
                    </p>
                  ) : (
                    filteredTeams.map((team) => {
                      const isSelected = selectedTeamIds.has(team.id);
                      return (
                        <button
                          key={team.id}
                          type="button"
                          className={`w-full flex items-center gap-3 p-3 rounded-lg transition-colors text-left ${
                            isSelected
                              ? 'bg-primary/10 border-2 border-primary'
                              : 'hover:bg-muted border-2 border-transparent'
                          }`}
                          onClick={() => handleToggleTeam(team.id)}
                        >
                          <div
                            className="h-8 w-8 shrink-0 rounded-lg"
                            style={{
                              backgroundColor: team.color || '#6B7280',
                            }}
                          />
                          <div className="flex-1 min-w-0">
                            <p className="font-medium truncate">{team.name}</p>
                            {team.description && (
                              <p className="text-xs text-muted-foreground truncate">
                                {team.description}
                              </p>
                            )}
                          </div>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Users className="h-3 w-3" />
                            {team._count.members}
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowAddDialog(false);
                    setSelectedTeamIds(new Set());
                    setSearchQuery('');
                  }}
                  disabled={isLoading}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleAssignTeams}
                  disabled={isLoading || selectedTeamIds.size === 0}
                >
                  {isLoading && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Assign {selectedTeamIds.size > 0 ? selectedTeamIds.size : ''}{' '}
                  Team{selectedTeamIds.size !== 1 ? 's' : ''}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      )}

      {/* Teams Grid */}
      {teams.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FolderTree className="h-12 w-12 text-muted-foreground/50" />
            <h3 className="mt-4 text-lg font-semibold">No teams assigned</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Assign teams to collaborate on this vision.
            </p>
            {canEdit && (
              <Button
                onClick={() => setShowAddDialog(true)}
                className="mt-4"
              >
                <Plus className="mr-2 h-4 w-4" />
                Assign Team
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {teams.map((team) => (
            <Card key={team.id} className="relative">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div
                    className="h-10 w-10 shrink-0 rounded-lg"
                    style={{ backgroundColor: team.color || '#6B7280' }}
                  />
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/teams/${team.id}`}
                      className="font-semibold hover:underline"
                    >
                      {team.name}
                    </Link>
                    {team.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                        {team.description}
                      </p>
                    )}
                    <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                      <Users className="h-3 w-3" />
                      {team._count.members} member
                      {team._count.members !== 1 ? 's' : ''}
                    </div>
                  </div>
                  {canEdit && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link href={`/teams/${team.id}`}>
                            <ExternalLink className="mr-2 h-4 w-4" />
                            View Team
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => setRemovingTeam(team)}
                          className="text-destructive focus:text-destructive"
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Remove from Vision
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Remove Confirmation */}
      <AlertDialog
        open={!!removingTeam}
        onOpenChange={() => setRemovingTeam(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Team from Vision?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove{' '}
              <strong>{removingTeam?.name}</strong> from this vision? The team
              will no longer be associated with this vision&apos;s activities.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isLoading}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleRemoveTeam}
              disabled={isLoading}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isLoading ? 'Removing...' : 'Remove'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
