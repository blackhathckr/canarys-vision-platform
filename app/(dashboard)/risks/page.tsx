/**
 * Risks List Page
 *
 * Display all risks with filtering and risk matrix visualization.
 */

import { Suspense } from 'react';
import Link from 'next/link';
import { Plus, AlertTriangle } from 'lucide-react';
import { auth } from '@/lib/auth/auth-options';
import { PageLoader } from '@/components/ui/page-loader';
import { EmptyState } from '@/components/ui/empty-state';
import risksLottie from '@/assets/lotties/risks.json';
import { prisma } from '@/lib/db/prisma';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { RiskMatrix } from '@/components/risks';
import {
  riskCategoryConfig,
  riskSeverityConfig,
  riskProbabilityConfig,
  riskStatusConfig,
  calculateRiskScore,
  getRiskLevel,
} from '@/lib/validations/risk';
import { hasPermission } from '@/lib/auth/permissions';
import { redirect } from 'next/navigation';

async function getRisks() {
  const session = await auth();
  if (!session?.user) {
    redirect('/login');
  }

  const risks = await prisma.risk.findMany({
    orderBy: [{ severity: 'desc' }, { probability: 'desc' }, { identifiedDate: 'desc' }],
    include: {
      vision: {
        select: {
          id: true,
          title: true,
        },
      },
    },
  });

  return { risks, session };
}

function RiskCard({ risk }: { risk: any }) {
  const score = calculateRiskScore(risk.probability, risk.severity);
  const level = getRiskLevel(score);
  const categoryConfig = riskCategoryConfig[risk.category as keyof typeof riskCategoryConfig];
  const statusConfig = riskStatusConfig[risk.status as keyof typeof riskStatusConfig];

  return (
    <Link href={`/risks/${risk.id}`}>
      <Card className="p-6 hover:shadow-lg transition-shadow">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="text-lg font-semibold mb-2">{risk.title}</h3>
            <p className="text-sm text-muted-foreground line-clamp-2">
              {risk.description}
            </p>
          </div>
          <AlertTriangle
            className={`h-6 w-6 ml-4 ${level.color}`}
          />
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          {categoryConfig && (
            <Badge
              variant="outline"
              className={categoryConfig.borderColor}
            >
              {categoryConfig.label}
            </Badge>
          )}
          <Badge variant="outline">
            {riskProbabilityConfig[risk.probability].label} Probability
          </Badge>
          <Badge variant="outline">
            {riskSeverityConfig[risk.severity].label} Severity
          </Badge>
          <Badge className={statusConfig.bgColor}>
            {statusConfig.label}
          </Badge>
        </div>

        <div className="flex items-center justify-between text-sm">
          <div>
            <span className="text-muted-foreground">Vision: </span>
            <span className="font-medium">{risk.vision.title}</span>
          </div>
          <div className={`font-semibold ${level.color}`}>
            Score: {score} ({level.level})
          </div>
        </div>

      </Card>
    </Link>
  );
}

function RisksList({ risks }: { risks: any[] }) {
  if (risks.length === 0) {
    return (
      <EmptyState
        lottieData={risksLottie}
        title="No risks found"
        description="Get started by creating your first risk assessment."
      />
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {risks.map((risk) => (
        <RiskCard key={risk.id} risk={risk} />
      ))}
    </div>
  );
}

export default async function RisksPage() {
  const { risks, session } = await getRisks();
  const canCreate = hasPermission(session.user, 'risks', 'create');

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Risk Management</h1>
          <p className="text-muted-foreground mt-1">
            Identify, assess, and mitigate project risks
          </p>
        </div>
        {canCreate && (
          <Link href="/risks/new">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              New Risk
            </Button>
          </Link>
        )}
      </div>

      {/* Risk Matrix */}
      {risks.length > 0 && (
        <Suspense fallback={<PageLoader lottieData={risksLottie} text="Loading risk matrix..." />}>
          <RiskMatrix risks={risks} />
        </Suspense>
      )}

      {/* Risks List */}
      <div>
        <h2 className="text-2xl font-semibold mb-4">All Risks</h2>
        <Suspense fallback={<PageLoader lottieData={risksLottie} text="Loading risks..." />}>
          <RisksList risks={risks} />
        </Suspense>
      </div>
    </div>
  );
}
