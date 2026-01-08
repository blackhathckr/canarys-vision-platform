'use client';

/**
 * RoadmapContainer Component
 *
 * Container for roadmap visualization with view mode switching.
 */

import { useState, useEffect, useCallback } from 'react';
import { AlertCircle } from 'lucide-react';

import { Card, CardContent } from '@/components/ui/card';
import { PageLoader } from '@/components/ui/page-loader';
import roadmapLottie from '@/assets/lotties/roadmap.json';
import { RoadmapControls, type ViewMode } from './roadmap-controls';
import { RoadmapHorizontal } from './roadmap-horizontal';
import { RoadmapVertical } from './roadmap-vertical';

interface Activity {
  id: string;
  title: string;
  status: string;
  priority: string;
  progress: number;
  startDate: string | null;
  endDate: string | null;
  assignedTo: {
    id: string;
    firstName: string;
    lastName: string;
    avatar: string | null;
  } | null;
  team: {
    id: string;
    name: string;
    color: string | null;
  } | null;
}

interface MilestoneStats {
  totalActivities: number;
  completedActivities: number;
  inProgressActivities: number;
  notStartedActivities: number;
  calculatedProgress: number;
}

interface Milestone {
  id: string;
  year: number;
  label: string;
  title: string;
  description: string | null;
  targetDate: string | null;
  status: string;
  progress: number;
  order: number;
  activities: Activity[];
  stats: MilestoneStats;
  _count: {
    activities: number;
    reviews: number;
  };
}

interface TimelineYear {
  year: number;
  label: string;
  milestones: Milestone[];
  hasActivities: boolean;
}

interface Vision {
  id: string;
  title: string;
  description: string | null;
  startYear: number;
  endYear: number;
  status: string;
  progress: number;
}

interface RoadmapData {
  vision: Vision;
  milestones: Milestone[];
  timeline: TimelineYear[];
  stats: {
    totalMilestones: number;
    completedMilestones: number;
    inProgressMilestones: number;
    totalActivities: number;
    yearSpan: number;
  };
}

interface RoadmapContainerProps {
  visionId: string;
  canEdit?: boolean;
}

export function RoadmapContainer({
  visionId,
  canEdit = false,
}: RoadmapContainerProps) {
  const [data, setData] = useState<RoadmapData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('vertical');
  const [showActivities, setShowActivities] = useState(true);
  const [selectedMilestoneId, setSelectedMilestoneId] = useState<string | null>(
    null
  );

  const fetchRoadmap = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/visions/${visionId}/roadmap`);

      if (!response.ok) {
        throw new Error('Failed to fetch roadmap data');
      }

      const result = await response.json();
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  }, [visionId]);

  useEffect(() => {
    fetchRoadmap();
  }, [fetchRoadmap]);

  const handleMilestoneClick = (milestoneId: string) => {
    setSelectedMilestoneId(
      selectedMilestoneId === milestoneId ? null : milestoneId
    );
  };

  if (isLoading) {
    return (
      <PageLoader
        lottieData={roadmapLottie}
        text="Loading roadmap..."
      />
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <AlertCircle className="h-12 w-12 text-destructive/50" />
          <h3 className="mt-4 text-lg font-semibold">Error loading roadmap</h3>
          <p className="mt-2 text-sm text-muted-foreground">{error}</p>
        </CardContent>
      </Card>
    );
  }

  if (!data) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Controls */}
      <RoadmapControls
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        showActivities={showActivities}
        onShowActivitiesChange={setShowActivities}
        stats={data.stats}
      />

      {/* Roadmap Views */}
      {viewMode === 'horizontal' && (
        <RoadmapHorizontal
          timeline={data.timeline}
          milestones={data.milestones}
          vision={data.vision}
          showActivities={showActivities}
          selectedMilestoneId={selectedMilestoneId}
          onMilestoneClick={handleMilestoneClick}
          canEdit={canEdit}
        />
      )}

      {viewMode === 'vertical' && (
        <RoadmapVertical
          timeline={data.timeline}
          milestones={data.milestones}
          vision={data.vision}
          showActivities={showActivities}
          selectedMilestoneId={selectedMilestoneId}
          onMilestoneClick={handleMilestoneClick}
          canEdit={canEdit}
        />
      )}
    </div>
  );
}

export type { RoadmapData, Milestone, Activity, TimelineYear, Vision };
