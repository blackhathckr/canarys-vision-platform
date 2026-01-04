'use client';

/**
 * FeatureList Component
 *
 * Manages features within a review.
 */

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  Plus,
  GripVertical,
  Edit,
  Trash2,
  CheckCircle2,
  Clock,
  AlertCircle,
  Loader2,
} from 'lucide-react';

import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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

interface Feature {
  id: string;
  title: string;
  description: string | null;
  status: string;
  order: number;
}

interface FeatureListProps {
  reviewId: string;
  features: Feature[];
  canEdit: boolean;
  isPublished: boolean;
}

const statusConfig: Record<
  string,
  { label: string; color: string; icon: React.ReactNode }
> = {
  PLANNED: {
    label: 'Planned',
    color: 'bg-gray-100 text-gray-700',
    icon: <Clock className="h-3 w-3" />,
  },
  IN_DEVELOPMENT: {
    label: 'In Development',
    color: 'bg-blue-100 text-blue-700',
    icon: <Clock className="h-3 w-3" />,
  },
  COMPLETED: {
    label: 'Completed',
    color: 'bg-green-100 text-green-700',
    icon: <CheckCircle2 className="h-3 w-3" />,
  },
  DEFERRED: {
    label: 'Deferred',
    color: 'bg-yellow-100 text-yellow-700',
    icon: <AlertCircle className="h-3 w-3" />,
  },
};

export function FeatureList({
  reviewId,
  features: initialFeatures,
  canEdit,
  isPublished,
}: FeatureListProps) {
  const router = useRouter();
  const [features, setFeatures] = useState(initialFeatures);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [editingFeature, setEditingFeature] = useState<Feature | null>(null);
  const [deletingFeatureId, setDeletingFeatureId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'PLANNED',
  });

  const handleAdd = () => {
    setEditingFeature(null);
    setFormData({ title: '', description: '', status: 'PLANNED' });
    setIsDialogOpen(true);
  };

  const handleEdit = (feature: Feature) => {
    setEditingFeature(feature);
    setFormData({
      title: feature.title,
      description: feature.description || '',
      status: feature.status,
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!formData.title.trim()) {
      toast.error('Title is required');
      return;
    }

    setIsLoading(true);

    try {
      const url = `/api/reviews/${reviewId}/features`;
      const method = editingFeature ? 'PATCH' : 'POST';
      const body = editingFeature
        ? { featureId: editingFeature.id, ...formData }
        : formData;

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to save feature');
      }

      const data = await response.json();

      if (editingFeature) {
        setFeatures(
          features.map((f) => (f.id === editingFeature.id ? data.feature : f))
        );
        toast.success('Feature updated');
      } else {
        setFeatures([...features, data.feature]);
        toast.success('Feature added');
      }

      setIsDialogOpen(false);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingFeatureId) return;

    setIsLoading(true);

    try {
      const response = await fetch(
        `/api/reviews/${reviewId}/features?featureId=${deletingFeatureId}`,
        { method: 'DELETE' }
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to delete feature');
      }

      setFeatures(features.filter((f) => f.id !== deletingFeatureId));
      toast.success('Feature deleted');
      setIsDeleteOpen(false);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'An error occurred');
    } finally {
      setIsLoading(false);
      setDeletingFeatureId(null);
    }
  };

  const handleStatusChange = async (featureId: string, newStatus: string) => {
    try {
      const response = await fetch(`/api/reviews/${reviewId}/features`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ featureId, status: newStatus }),
      });

      if (!response.ok) {
        throw new Error('Failed to update status');
      }

      setFeatures(
        features.map((f) => (f.id === featureId ? { ...f, status: newStatus } : f))
      );
      toast.success('Status updated');
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const canModify = canEdit && !isPublished;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold">Features</h3>
          <p className="text-sm text-muted-foreground">
            {features.length} feature{features.length !== 1 ? 's' : ''} in this review
          </p>
        </div>
        {canModify && (
          <Button size="sm" onClick={handleAdd}>
            <Plus className="mr-2 h-4 w-4" />
            Add Feature
          </Button>
        )}
      </div>

      {/* Features List */}
      {features.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <CheckCircle2 className="h-12 w-12 text-muted-foreground/50" />
            <h3 className="mt-4 text-lg font-semibold">No features yet</h3>
            <p className="mt-2 text-sm text-muted-foreground text-center max-w-sm">
              Add features to track what was developed or planned during this period.
            </p>
            {canModify && (
              <Button className="mt-4" onClick={handleAdd}>
                <Plus className="mr-2 h-4 w-4" />
                Add Feature
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {features.map((feature) => {
            const status = statusConfig[feature.status] || statusConfig.PLANNED;

            return (
              <Card key={feature.id}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    {canModify && (
                      <div className="mt-1 cursor-grab text-muted-foreground hover:text-foreground">
                        <GripVertical className="h-4 w-4" />
                      </div>
                    )}

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="font-medium">{feature.title}</h4>
                          {feature.description && (
                            <p className="text-sm text-muted-foreground mt-1">
                              {feature.description}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          {canModify ? (
                            <Select
                              value={feature.status}
                              onValueChange={(value) =>
                                handleStatusChange(feature.id, value)
                              }
                            >
                              <SelectTrigger className="w-36 h-8">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {Object.entries(statusConfig).map(([key, config]) => (
                                  <SelectItem key={key} value={key}>
                                    <div className="flex items-center gap-2">
                                      {config.icon}
                                      {config.label}
                                    </div>
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          ) : (
                            <Badge className={cn('gap-1', status.color)}>
                              {status.icon}
                              {status.label}
                            </Badge>
                          )}

                          {canModify && (
                            <div className="flex items-center gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => handleEdit(feature)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-destructive hover:text-destructive"
                                onClick={() => {
                                  setDeletingFeatureId(feature.id);
                                  setIsDeleteOpen(true);
                                }}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingFeature ? 'Edit Feature' : 'Add Feature'}
            </DialogTitle>
            <DialogDescription>
              {editingFeature
                ? 'Update the feature details.'
                : 'Add a new feature to this review.'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Title *</label>
              <Input
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                placeholder="Feature title"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Description</label>
              <Textarea
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder="Brief description of the feature..."
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Status</label>
              <Select
                value={formData.status}
                onValueChange={(value) =>
                  setFormData({ ...formData, status: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(statusConfig).map(([key, config]) => (
                    <SelectItem key={key} value={key}>
                      <div className="flex items-center gap-2">
                        {config.icon}
                        {config.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsDialogOpen(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button onClick={handleSubmit} disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {editingFeature ? 'Save Changes' : 'Add Feature'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Feature?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The feature will be permanently removed
              from this review.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isLoading}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isLoading}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
