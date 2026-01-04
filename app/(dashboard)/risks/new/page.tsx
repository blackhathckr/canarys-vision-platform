/**
 * New Risk Page
 *
 * Create a new risk assessment.
 */

import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth/auth-options';
import { hasPermission } from '@/lib/auth/permissions';
import { prisma } from '@/lib/db/prisma';
import { Card } from '@/components/ui/card';
import { RiskForm } from '@/components/risks';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';

async function getVisions() {
  const session = await auth();
  if (!session?.user) {
    redirect('/login');
  }

  if (!hasPermission(session.user, 'risks', 'create')) {
    redirect('/risks');
  }

  const visions = await prisma.vision.findMany({
    where: {
      status: {
        in: ['DRAFT', 'ACTIVE'],
      },
    },
    select: {
      id: true,
      title: true,
      status: true,
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  return { visions, session };
}

export default async function NewRiskPage({
  searchParams,
}: {
  searchParams: { visionId?: string };
}) {
  const { visions } = await getVisions();
  const defaultVisionId = searchParams.visionId || visions[0]?.id;

  if (!defaultVisionId) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Create New Risk</h1>
          <p className="text-muted-foreground mt-1">
            Add a new risk assessment to your project
          </p>
        </div>

        <Card className="p-12 text-center">
          <h3 className="text-lg font-semibold mb-2">No Active Visions</h3>
          <p className="text-muted-foreground">
            You need at least one active vision to create a risk assessment.
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Create New Risk</h1>
        <p className="text-muted-foreground mt-1">
          Add a new risk assessment to your project
        </p>
      </div>

      <RiskForm visionId={defaultVisionId} />
    </div>
  );
}
