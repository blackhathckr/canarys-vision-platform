/**
 * Create New Vision Page
 *
 * Form page for creating a new vision.
 * Only accessible to users with vision creation permissions.
 */

import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';

import { auth } from '@/lib/auth/auth-options';
import { hasPermission } from '@/lib/auth/permissions';
import { Button } from '@/components/ui/button';
import { VisionForm } from '@/components/vision/vision-form';

export default async function NewVisionPage() {
  const session = await auth();

  if (!session?.user) {
    redirect('/login');
  }

  // Check permission
  if (!hasPermission(session.user, 'visions', 'create')) {
    redirect('/visions');
  }

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 lg:p-6">
      {/* Back Link */}
      <div>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/visions">
            <ChevronLeft className="mr-1 h-4 w-4" />
            Back to Visions
          </Link>
        </Button>
      </div>

      {/* Form */}
      <div className="mx-auto w-full max-w-2xl">
        <VisionForm mode="create" />
      </div>
    </div>
  );
}
