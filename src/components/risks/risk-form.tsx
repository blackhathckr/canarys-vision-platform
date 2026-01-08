'use client';

/**
 * Risk Form Component
 *
 * Form for creating and editing risks.
 */

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DatePicker } from '@/components/ui/date-picker';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import {
  type RiskCategory,
  type RiskProbability,
  type RiskSeverity,
  type RiskStatus,
  riskCategoryConfig,
  riskProbabilityConfig,
  riskSeverityConfig,
  riskStatusConfig,
  calculateRiskScore,
  getRiskLevel,
} from '@/lib/validations/risk';

interface RiskFormData {
  title: string;
  description: string;
  category: RiskCategory | '';
  severity: RiskSeverity;
  probability: RiskProbability;
  impact: string;
  mitigation: string;
  contingency: string;
  status: RiskStatus;
  ownerId?: string;
  reviewDate?: string;
}

interface RiskFormProps {
  visionId: string;
  initialData?: Partial<RiskFormData>;
  riskId?: string;
  onSuccess?: (risk: any) => void;
  onCancel?: () => void;
}

export function RiskForm({
  visionId,
  initialData,
  riskId,
  onSuccess,
  onCancel,
}: RiskFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<RiskFormData>({
    title: initialData?.title || '',
    description: initialData?.description || '',
    category: initialData?.category || '',
    severity: initialData?.severity || 'MEDIUM',
    probability: initialData?.probability || 'MEDIUM',
    impact: initialData?.impact || '',
    mitigation: initialData?.mitigation || '',
    contingency: initialData?.contingency || '',
    status: initialData?.status || 'IDENTIFIED',
    ownerId: initialData?.ownerId,
    reviewDate: initialData?.reviewDate,
  });

  const handleChange = (
    field: keyof RiskFormData,
    value: string | undefined
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const payload = {
        ...formData,
        category: formData.category || undefined,
        impact: formData.impact || null,
        mitigation: formData.mitigation || null,
        contingency: formData.contingency || null,
        visionId,
      };

      const url = riskId ? `/api/risks/${riskId}` : '/api/risks';
      const method = riskId ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to save risk');
      }

      const risk = await response.json();

      if (onSuccess) {
        onSuccess(risk);
      } else {
        router.push(`/risks/${risk.id}`);
      }
    } catch (err) {
      console.error('Error saving risk:', err);
      setError(err instanceof Error ? err.message : 'Failed to save risk');
    } finally {
      setLoading(false);
    }
  };

  // Calculate risk score for preview
  const riskScore =
    formData.severity && formData.probability
      ? calculateRiskScore(formData.probability, formData.severity)
      : 0;
  const riskLevel = riskScore ? getRiskLevel(riskScore) : null;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg">
          <p className="text-sm font-medium text-red-900 dark:text-red-100">
            {error}
          </p>
        </div>
      )}

      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Basic Information</h3>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => handleChange('title', e.target.value)}
              placeholder="Enter risk title"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              placeholder="Describe the risk in detail"
              rows={4}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Select
              value={formData.category}
              onValueChange={(value) =>
                handleChange('category', value as RiskCategory)
              }
            >
              <SelectTrigger id="category">
                <SelectValue placeholder="Select risk category" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(riskCategoryConfig).map(([key, config]) => (
                  <SelectItem key={key} value={key}>
                    {config.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Risk Assessment</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div className="space-y-2">
            <Label htmlFor="probability">Probability *</Label>
            <Select
              value={formData.probability}
              onValueChange={(value) =>
                handleChange('probability', value as RiskProbability)
              }
            >
              <SelectTrigger id="probability">
                <SelectValue placeholder="Select probability" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(riskProbabilityConfig).map(([key, config]) => (
                  <SelectItem key={key} value={key}>
                    {config.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="severity">Severity *</Label>
            <Select
              value={formData.severity}
              onValueChange={(value) =>
                handleChange('severity', value as RiskSeverity)
              }
            >
              <SelectTrigger id="severity">
                <SelectValue placeholder="Select severity" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(riskSeverityConfig).map(([key, config]) => (
                  <SelectItem key={key} value={key}>
                    {config.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {riskLevel && (
          <div className="p-4 bg-muted rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Risk Score:</span>
              <span className="text-2xl font-bold">{riskScore}</span>
            </div>
            <div className="flex items-center justify-between mt-2">
              <span className="text-sm font-medium">Risk Level:</span>
              <span className={cn('text-lg font-semibold', riskLevel.color)}>
                {riskLevel.level}
              </span>
            </div>
          </div>
        )}

        <div className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="impact">Impact Analysis</Label>
            <Textarea
              id="impact"
              value={formData.impact}
              onChange={(e) => handleChange('impact', e.target.value)}
              placeholder="Describe the potential impact if this risk occurs"
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="mitigation">Mitigation Strategy</Label>
            <Textarea
              id="mitigation"
              value={formData.mitigation}
              onChange={(e) => handleChange('mitigation', e.target.value)}
              placeholder="Describe strategies to reduce probability or impact"
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="contingency">Contingency Plan</Label>
            <Textarea
              id="contingency"
              value={formData.contingency}
              onChange={(e) => handleChange('contingency', e.target.value)}
              placeholder="Describe actions if the risk occurs"
              rows={3}
            />
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Management</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select
              value={formData.status}
              onValueChange={(value) =>
                handleChange('status', value as RiskStatus)
              }
            >
              <SelectTrigger id="status">
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(riskStatusConfig).map(([key, config]) => (
                  <SelectItem key={key} value={key}>
                    {config.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="reviewDate">Review Date</Label>
            <DatePicker
              id="reviewDate"
              value={formData.reviewDate ? new Date(formData.reviewDate) : null}
              onChange={(date) => handleChange('reviewDate', date?.toISOString())}
              placeholder="Select review date"
            />
          </div>
        </div>
      </Card>

      <div className="flex justify-end gap-4">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel || (() => router.back())}
          disabled={loading}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? 'Saving...' : riskId ? 'Update Risk' : 'Create Risk'}
        </Button>
      </div>
    </form>
  );
}
