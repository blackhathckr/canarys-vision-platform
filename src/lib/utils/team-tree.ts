/**
 * Team Tree Utility
 *
 * Builds hierarchical team structure from flat list.
 * Separated from client component to allow server-side usage.
 */

export interface TeamNode {
  id: string;
  name: string;
  description: string | null;
  color: string | null;
  _count: {
    members: number;
  };
  subTeams?: TeamNode[];
}

/**
 * Build hierarchical team structure from flat list
 */
export function buildTeamTree(
  teams: Array<{
    id: string;
    name: string;
    description: string | null;
    color: string | null;
    parentId: string | null;
    _count: { members: number };
  }>
): TeamNode[] {
  const teamMap = new Map<string, TeamNode>();
  const rootTeams: TeamNode[] = [];

  // First pass: create all team nodes
  teams.forEach((team) => {
    teamMap.set(team.id, {
      ...team,
      subTeams: [],
    });
  });

  // Second pass: build hierarchy
  teams.forEach((team) => {
    const node = teamMap.get(team.id)!;

    if (team.parentId && teamMap.has(team.parentId)) {
      const parent = teamMap.get(team.parentId)!;
      parent.subTeams = parent.subTeams || [];
      parent.subTeams.push(node);
    } else {
      rootTeams.push(node);
    }
  });

  return rootTeams;
}
