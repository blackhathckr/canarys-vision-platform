/**
 * Edit Risk Page
 *
 * Edit an existing risk assessment.
 */

import { notFound, redirect } from 'next/navigation';
import { auth } from '@/lib/auth/auth-options';
import { hasPermission } from '@/lib/auth/permissions';
import { prisma } from '@/lib/db/prisma';
import { RiskForm } from '@/components/risks';

async function getRisk(id: string) {
  const session = await auth();
  if (!session?.user) {
    redirect('/login');
  }

  if (!hasPermission(session.user, 'risks', 'update')) {
    redirect(`/risks/${id}`);
  }

  const risk = await prisma.risk.findUnique({
    where: { id },
    include: {
      vision: {
        select: {
          id: true,
          title: true,
        },
      },
    },
  });

  if (!risk) {
    notFound();
  }

  return { risk, session };
}

export default async function EditRiskPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { risk } = await getRisk(id);

  const initialData = {
    title: risk.title,
    description: risk.description,
    category: risk.category,
    severity: risk.severity,
    probability: risk.probability,
    impact: risk.impact || '',
    mitigation: risk.mitigation || '',
    contingency: risk.contingency || '',
    status: risk.status,
    ownerId: risk.ownerId || undefined,
    reviewDate: risk.reviewDate?.toISOString() || undefined,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Edit Risk</h1>
        <p className="text-muted-foreground mt-1">
          Update the risk assessment details
        </p>
      </div>

      <RiskForm
        visionId={risk.visionId}
        initialData={initialData}
        riskId={risk.id}
      />
    </div>
  );
}
