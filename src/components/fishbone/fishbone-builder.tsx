'use client';

/**
 * FishboneBuilder Component
 *
 * Interactive editor for building fishbone diagrams.
 * Allows adding/editing categories and causes.
 */

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  Plus,
  Trash2,
  Edit2,
  Save,
  X,
  AlertTriangle,
  Link as LinkIcon,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { getCategoryColor } from '@/lib/validations/fishbone';

interface Challenge {
  id: string;
  title: string;
  severity: string;
  status: string;
}

interface FishboneItem {
  id: string;
  cause: string;
  subCause?: string | null;
  order: number;
  challengeId?: string | null;
  challenge?: Challenge | null;
}

interface FishboneCategory {
  id: string;
  name: string;
  color: string | null;
  order: number;
  items: FishboneItem[];
}

interface FishboneBuilderProps {
  diagramId: string;
  initialCategories: FishboneCategory[];
  availableChallenges?: Challenge[];
  canEdit?: boolean;
}

export function FishboneBuilder({
  diagramId,
  initialCategories,
  availableChallenges = [],
  canEdit = true,
}: FishboneBuilderProps) {
  const router = useRouter();
  const [categories, setCategories] = useState<FishboneCategory[]>(initialCategories);
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [editingItem, setEditingItem] = useState<{
    categoryId: string;
    item?: FishboneItem;
  } | null>(null);
  const [itemForm, setItemForm] = useState({
    cause: '',
    subCause: '',
    challengeId: '',
  });
  const [isLoading, setIsLoading] = useState(false);

  // Add new category
  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) return;

    setIsLoading(true);
    try {
      const response = await fetch(`/api/fishbone/${diagramId}/categories`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newCategoryName,
          color: getCategoryColor(newCategoryName),
        }),
      });

      if (!response.ok) throw new Error('Failed to add category');

      const { category } = await response.json();
      setCategories((prev) => [...prev, { ...category, items: [] }]);
      setNewCategoryName('');
      setIsAddingCategory(false);
      toast.success('Category added');
    } catch (error) {
      toast.error('Failed to add category');
    } finally {
      setIsLoading(false);
    }
  };

  // Delete category
  const handleDeleteCategory = async (categoryId: string) => {
    setIsLoading(true);
    try {
      const response = await fetch(
        `/api/fishbone/${diagramId}/categories/${categoryId}`,
        { method: 'DELETE' }
      );

      if (!response.ok) throw new Error('Failed to delete category');

      setCategories((prev) => prev.filter((c) => c.id !== categoryId));
      toast.success('Category deleted');
    } catch (error) {
      toast.error('Failed to delete category');
    } finally {
      setIsLoading(false);
    }
  };

  // Add/edit item
  const handleSaveItem = async () => {
    if (!editingItem || !itemForm.cause.trim()) return;

    setIsLoading(true);
    try {
      const isEditing = !!editingItem.item;
      const url = `/api/fishbone/${diagramId}/items`;

      const response = await fetch(url, {
        method: isEditing ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(isEditing && { itemId: editingItem.item!.id }),
          categoryId: editingItem.categoryId,
          cause: itemForm.cause,
          subCause: itemForm.subCause || null,
          challengeId: itemForm.challengeId || null,
        }),
      });

      if (!response.ok) throw new Error('Failed to save item');

      const { item } = await response.json();

      setCategories((prev) =>
        prev.map((cat) => {
          if (cat.id !== editingItem.categoryId) return cat;

          if (isEditing) {
            return {
              ...cat,
              items: cat.items.map((i) => (i.id === item.id ? item : i)),
            };
          } else {
            return {
              ...cat,
              items: [...cat.items, item],
            };
          }
        })
      );

      setEditingItem(null);
      setItemForm({ cause: '', subCause: '', challengeId: '' });
      toast.success(isEditing ? 'Cause updated' : 'Cause added');
    } catch (error) {
      toast.error('Failed to save cause');
    } finally {
      setIsLoading(false);
    }
  };

  // Delete item
  const handleDeleteItem = async (categoryId: string, itemId: string) => {
    setIsLoading(true);
    try {
      const response = await fetch(
        `/api/fishbone/${diagramId}/items?itemId=${itemId}`,
        { method: 'DELETE' }
      );

      if (!response.ok) throw new Error('Failed to delete item');

      setCategories((prev) =>
        prev.map((cat) => {
          if (cat.id !== categoryId) return cat;
          return {
            ...cat,
            items: cat.items.filter((i) => i.id !== itemId),
          };
        })
      );
      toast.success('Cause deleted');
    } catch (error) {
      toast.error('Failed to delete cause');
    } finally {
      setIsLoading(false);
    }
  };

  // Open edit dialog
  const openEditDialog = (categoryId: string, item?: FishboneItem) => {
    setEditingItem({ categoryId, item });
    setItemForm({
      cause: item?.cause || '',
      subCause: item?.subCause || '',
      challengeId: item?.challengeId || '',
    });
  };

  return (
    <div className="space-y-6">
      {/* Categories Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {categories.map((category) => (
          <CategoryEditor
            key={category.id}
            category={category}
            canEdit={canEdit}
            onAddItem={() => openEditDialog(category.id)}
            onEditItem={(item) => openEditDialog(category.id, item)}
            onDeleteItem={(itemId) => handleDeleteItem(category.id, itemId)}
            onDeleteCategory={() => handleDeleteCategory(category.id)}
          />
        ))}

        {/* Add Category Card */}
        {canEdit && (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-8">
              {isAddingCategory ? (
                <div className="w-full space-y-4">
                  <Input
                    placeholder="Category name (e.g., Method)"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    autoFocus
                  />
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={handleAddCategory}
                      disabled={isLoading}
                    >
                      <Save className="mr-2 h-4 w-4" />
                      Save
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setIsAddingCategory(false);
                        setNewCategoryName('');
                      }}
                    >
                      <X className="mr-2 h-4 w-4" />
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <Button
                  variant="ghost"
                  onClick={() => setIsAddingCategory(true)}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add Category
                </Button>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Item Edit Dialog */}
      <Dialog
        open={!!editingItem}
        onOpenChange={(open) => !open && setEditingItem(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingItem?.item ? 'Edit Cause' : 'Add Cause'}
            </DialogTitle>
            <DialogDescription>
              Add a potential cause for the problem.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Cause *</label>
              <Input
                placeholder="Primary cause"
                value={itemForm.cause}
                onChange={(e) =>
                  setItemForm((prev) => ({ ...prev, cause: e.target.value }))
                }
              />
            </div>

            <div>
              <label className="text-sm font-medium">Sub-cause (optional)</label>
              <Textarea
                placeholder="Additional details or sub-cause"
                value={itemForm.subCause}
                onChange={(e) =>
                  setItemForm((prev) => ({ ...prev, subCause: e.target.value }))
                }
              />
            </div>

            {availableChallenges.length > 0 && (
              <div>
                <label className="text-sm font-medium">
                  Link to Challenge (optional)
                </label>
                <Select
                  value={itemForm.challengeId}
                  onValueChange={(value) =>
                    setItemForm((prev) => ({
                      ...prev,
                      challengeId: value === 'none' ? '' : value,
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a challenge" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No challenge</SelectItem>
                    {availableChallenges.map((challenge) => (
                      <SelectItem key={challenge.id} value={challenge.id}>
                        {challenge.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingItem(null)}>
              Cancel
            </Button>
            <Button onClick={handleSaveItem} disabled={isLoading}>
              {isLoading ? 'Saving...' : 'Save'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/**
 * CategoryEditor Component
 *
 * Editable category card with items list.
 */
function CategoryEditor({
  category,
  canEdit,
  onAddItem,
  onEditItem,
  onDeleteItem,
  onDeleteCategory,
}: {
  category: FishboneCategory;
  canEdit: boolean;
  onAddItem: () => void;
  onEditItem: (item: FishboneItem) => void;
  onDeleteItem: (itemId: string) => void;
  onDeleteCategory: () => void;
}) {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <Card>
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: category.color || '#6B7280' }}
              />
              <CardTitle className="text-base">{category.name}</CardTitle>
              <Badge variant="secondary" className="text-xs">
                {category.items.length}
              </Badge>
            </div>

            <div className="flex items-center gap-1">
              <CollapsibleTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </Button>
              </CollapsibleTrigger>
              {canEdit && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-destructive"
                  onClick={onDeleteCategory}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </CardHeader>

        <CollapsibleContent>
          <CardContent className="pt-2">
            <div className="space-y-2">
              {category.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-2 p-2 rounded-md bg-muted/50 group"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{item.cause}</p>
                    {item.subCause && (
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {item.subCause}
                      </p>
                    )}
                    {item.challenge && (
                      <Badge
                        variant="outline"
                        className="mt-1 text-xs gap-1"
                      >
                        <LinkIcon className="h-3 w-3" />
                        {item.challenge.title}
                      </Badge>
                    )}
                  </div>

                  {canEdit && (
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => onEditItem(item)}
                      >
                        <Edit2 className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive"
                        onClick={() => onDeleteItem(item.id)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  )}
                </div>
              ))}

              {category.items.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No causes added yet
                </p>
              )}

              {canEdit && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full mt-2"
                  onClick={onAddItem}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add Cause
                </Button>
              )}
            </div>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}
