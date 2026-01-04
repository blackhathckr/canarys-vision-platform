/**
 * Risk Detail Page
 *
 * View detailed information about a specific risk.
 */

import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { Edit, Trash2, AlertTriangle, Calendar, User } from 'lucide-react';
import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CommentsSection } from '@/components/collaboration';
import {
  riskCategoryConfig,
  riskSeverityConfig,
  riskProbabilityConfig,
  riskStatusConfig,
  calculateRiskScore,
  getRiskLevel,
} from '@/lib/validations/risk';
import { hasPermission } from '@/lib/auth/permissions';

async function getRisk(id: string) {
  const session = await auth();
  if (!session?.user) {
    redirect('/login');
  }

  const risk = await prisma.risk.findUnique({
    where: { id },
    include: {
      vision: {
        select: {
          id: true,
          title: true,
          status: true,
        },
      },
    },
  });

  if (!risk) {
    notFound();
  }

  return { risk, session };
}

export default async function RiskDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { risk, session } = await getRisk(id);

  const canUpdate = hasPermission(session.user, 'risks', 'update');
  const canDelete = hasPermission(session.user, 'risks', 'delete');

  const score = calculateRiskScore(risk.probability, risk.severity);
  const level = getRiskLevel(score);
  const categoryConfig = risk.category
    ? riskCategoryConfig[risk.category as keyof typeof riskCategoryConfig]
    : null;
  const statusConfig = riskStatusConfig[risk.status as keyof typeof riskStatusConfig];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <AlertTriangle className={`h-8 w-8 ${level.color}`} />
            <h1 className="text-3xl font-bold">{risk.title}</h1>
          </div>
          <div className="flex flex-wrap gap-2 mt-4">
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
        </div>
        <div className="flex gap-2">
          {canUpdate && (
            <Link href={`/risks/${risk.id}/edit`}>
              <Button variant="outline">
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </Button>
            </Link>
          )}
          {canDelete && (
            <Button variant="outline" className="text-destructive">
              <Trash2 className="h-4 w-4 mr-2" />
              Delete
            </Button>
          )}
        </div>
      </div>

      {/* Risk Score Card */}
      <Card className={`p-6 ${level.bgColor}`}>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground mb-1">
              Risk Score
            </p>
            <p className={`text-4xl font-bold ${level.color}`}>{score}</p>
          </div>
          <div className="text-right">
            <p className="text-sm font-medium text-muted-foreground mb-1">
              Risk Level
            </p>
            <p className={`text-2xl font-bold ${level.color}`}>
              {level.level}
            </p>
          </div>
        </div>
      </Card>

      <Tabs defaultValue="details" className="w-full">
        <TabsList>
          <TabsTrigger value="details">Details</TabsTrigger>
          <TabsTrigger value="assessment">Assessment</TabsTrigger>
          <TabsTrigger value="comments">Comments</TabsTrigger>
        </TabsList>

        <TabsContent value="details" className="mt-6">
          <div className="space-y-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Description</h3>
              <p className="text-muted-foreground whitespace-pre-wrap">
                {risk.description}
              </p>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <User className="h-5 w-5 text-muted-foreground" />
                  <h3 className="text-lg font-semibold">Owner</h3>
                </div>
                {risk.ownerId ? (
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">
                        Owner assigned
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="text-muted-foreground">No owner assigned</p>
                )}
              </Card>

              <Card className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Calendar className="h-5 w-5 text-muted-foreground" />
                  <h3 className="text-lg font-semibold">Dates</h3>
                </div>
                <div className="space-y-2">
                  <div>
                    <p className="text-sm text-muted-foreground">Identified</p>
                    <p className="font-medium">
                      {new Date(risk.identifiedDate).toLocaleDateString()}
                    </p>
                  </div>
                  {risk.reviewDate && (
                    <div>
                      <p className="text-sm text-muted-foreground">Review Date</p>
                      <p className="font-medium">
                        {new Date(risk.reviewDate).toLocaleDateString()}
                      </p>
                    </div>
                  )}
                </div>
              </Card>
            </div>

            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Related Vision</h3>
              <Link
                href={`/visions/${risk.vision.id}`}
                className="text-primary hover:underline"
              >
                {risk.vision.title}
              </Link>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="assessment" className="mt-6">
          <div className="space-y-6">
            {risk.impact && (
              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4">Impact Analysis</h3>
                <p className="text-muted-foreground whitespace-pre-wrap">
                  {risk.impact}
                </p>
              </Card>
            )}

            {risk.mitigation && (
              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4">Mitigation Strategy</h3>
                <p className="text-muted-foreground whitespace-pre-wrap">
                  {risk.mitigation}
                </p>
              </Card>
            )}

            {risk.contingency && (
              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4">Contingency Plan</h3>
                <p className="text-muted-foreground whitespace-pre-wrap">
                  {risk.contingency}
                </p>
              </Card>
            )}

            {!risk.impact && !risk.mitigation && !risk.contingency && (
              <Card className="p-12 text-center">
                <p className="text-muted-foreground">
                  No assessment details available yet.
                </p>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="comments" className="mt-6">
          <CommentsSection
            entityType="risk"
            entityId={risk.id}
            currentUserId={session.user.id}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
