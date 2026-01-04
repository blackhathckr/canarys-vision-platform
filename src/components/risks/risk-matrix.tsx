'use client';

/**
 * Risk Matrix Component
 *
 * Visualizes risks in a probability vs severity matrix.
 */

import { useMemo } from 'react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import {
  type RiskProbability,
  type RiskSeverity,
  riskProbabilityConfig,
  riskSeverityConfig,
  calculateRiskScore,
  getRiskLevel,
} from '@/lib/validations/risk';

interface Risk {
  id: string;
  title: string;
  probability: RiskProbability;
  severity: RiskSeverity;
  status: string;
}

interface RiskMatrixProps {
  risks: Risk[];
}

export function RiskMatrix({ risks }: RiskMatrixProps) {
  // Group risks by probability and severity
  const risksByCell = useMemo(() => {
    const cells: Record<string, Risk[]> = {};

    risks.forEach((risk) => {
      const key = `${risk.probability}-${risk.severity}`;
      if (!cells[key]) {
        cells[key] = [];
      }
      cells[key].push(risk);
    });

    return cells;
  }, [risks]);

  const getCellColor = (probability: RiskProbability, severity: RiskSeverity) => {
    const score = calculateRiskScore(probability, severity);
    const level = getRiskLevel(score);

    if (score >= 15) {
      return 'bg-red-100 dark:bg-red-950 border-red-300 dark:border-red-800';
    } else if (score >= 10) {
      return 'bg-orange-100 dark:bg-orange-950 border-orange-300 dark:border-orange-800';
    } else if (score >= 6) {
      return 'bg-yellow-100 dark:bg-yellow-950 border-yellow-300 dark:border-yellow-800';
    } else {
      return 'bg-green-100 dark:bg-green-950 border-green-300 dark:border-green-800';
    }
  };

  const probabilities: RiskProbability[] = [
    'VERY_HIGH',
    'HIGH',
    'MEDIUM',
    'LOW',
    'VERY_LOW',
  ];

  const severities: RiskSeverity[] = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

  return (
    <Card className="p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold">Risk Matrix</h3>
        <p className="text-sm text-muted-foreground">
          Probability vs. Severity visualization
        </p>
      </div>

      <div className="overflow-x-auto">
        <div className="inline-block min-w-full">
          <div className="grid gap-1" style={{ gridTemplateColumns: '120px repeat(4, 1fr)' }}>
            {/* Header Row */}
            <div className="p-2" />
            {severities.map((severity) => (
              <div
                key={severity}
                className="p-2 text-center font-medium text-sm bg-muted rounded-t"
              >
                {riskSeverityConfig[severity].label}
                <div className="text-xs text-muted-foreground">Severity</div>
              </div>
            ))}

            {/* Matrix Rows */}
            {probabilities.map((probability) => (
              <>
                {/* Y-axis label */}
                <div
                  key={`label-${probability}`}
                  className="p-2 flex items-center justify-center font-medium text-sm bg-muted rounded-l"
                >
                  <div className="text-center">
                    <div>{riskProbabilityConfig[probability].label}</div>
                    <div className="text-xs text-muted-foreground">Probability</div>
                  </div>
                </div>

                {/* Matrix cells */}
                {severities.map((severity) => {
                  const key = `${probability}-${severity}`;
                  const cellRisks = risksByCell[key] || [];
                  const score = calculateRiskScore(probability, severity);
                  const level = getRiskLevel(score);

                  return (
                    <div
                      key={key}
                      className={cn(
                        'p-2 border-2 min-h-[100px] transition-colors',
                        getCellColor(probability, severity)
                      )}
                    >
                      <div className="text-xs font-medium mb-2 text-center">
                        Score: {score}
                        <Badge
                          variant="outline"
                          className="ml-2 text-xs"
                          style={{ fontSize: '0.65rem' }}
                        >
                          {level.level}
                        </Badge>
                      </div>
                      {cellRisks.length > 0 && (
                        <div className="space-y-1">
                          {cellRisks.map((risk) => (
                            <Link
                              key={risk.id}
                              href={`/risks/${risk.id}`}
                              className="block"
                            >
                              <div className="text-xs p-2 bg-background/80 hover:bg-background rounded border hover:border-primary transition-colors">
                                <div className="font-medium truncate">
                                  {risk.title}
                                </div>
                                <div className="text-muted-foreground mt-1">
                                  {risk.status}
                                </div>
                              </div>
                            </Link>
                          ))}
                          {cellRisks.length > 3 && (
                            <div className="text-xs text-center text-muted-foreground">
                              +{cellRisks.length - 3} more
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </>
            ))}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-6 flex items-center justify-center gap-6 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-green-100 dark:bg-green-950 border-2 border-green-300 dark:border-green-800 rounded" />
          <span className="text-muted-foreground">Low (1-5)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-yellow-100 dark:bg-yellow-950 border-2 border-yellow-300 dark:border-yellow-800 rounded" />
          <span className="text-muted-foreground">Medium (6-9)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-orange-100 dark:bg-orange-950 border-2 border-orange-300 dark:border-orange-800 rounded" />
          <span className="text-muted-foreground">High (10-14)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-red-100 dark:bg-red-950 border-2 border-red-300 dark:border-red-800 rounded" />
          <span className="text-muted-foreground">Extreme (15-20)</span>
        </div>
      </div>
    </Card>
  );
}
