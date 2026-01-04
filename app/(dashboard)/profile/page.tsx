/**
 * User Profile Page
 *
 * Allows users to view and update their profile information.
 */

import { auth } from '@/lib/auth/auth-options';
import { prisma } from '@/lib/db/prisma';
import { redirect } from 'next/navigation';
import { ProfileForm } from '@/components/user/profile-form';
import { ProfileHeader } from '@/components/user/profile-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { ChangePasswordForm } from '@/components/user/change-password-form';

export default async function ProfilePage() {
  const session = await auth();

  if (!session?.user) {
    redirect('/login');
  }

  // Fetch full user data
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      avatar: true,
      role: true,
      isActive: true,
      lastLogin: true,
      createdAt: true,
      updatedAt: true,
      teamMemberships: {
        include: {
          team: {
            select: {
              id: true,
              name: true,
              color: true,
            },
          },
        },
      },
      _count: {
        select: {
          assignedActivities: true,
          comments: true,
          createdVisions: true,
        },
      },
    },
  });

  if (!user) {
    redirect('/login');
  }

  return (
    <div className="flex flex-col gap-6 py-6 px-4 lg:px-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">My Profile</h1>
        <p className="text-muted-foreground">
          Manage your account settings and profile information
        </p>
      </div>

      <Separator />

      {/* Profile Header with Avatar */}
      <ProfileHeader user={user} />

      <div className="grid gap-6 md:grid-cols-2">
        {/* Profile Information Form */}
        <Card>
          <CardHeader>
            <CardTitle>Profile Information</CardTitle>
            <CardDescription>
              Update your personal information and email address
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ProfileForm user={user} />
          </CardContent>
        </Card>

        {/* Change Password Form */}
        <Card>
          <CardHeader>
            <CardTitle>Change Password</CardTitle>
            <CardDescription>
              Update your password to keep your account secure
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChangePasswordForm />
          </CardContent>
        </Card>
      </div>

      {/* Account Statistics */}
      <Card>
        <CardHeader>
          <CardTitle>Account Overview</CardTitle>
          <CardDescription>
            Your activity and team memberships
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            <div className="rounded-lg border p-4">
              <p className="text-sm font-medium text-muted-foreground">Assigned Activities</p>
              <p className="text-2xl font-bold">{user._count.assignedActivities}</p>
            </div>
            <div className="rounded-lg border p-4">
              <p className="text-sm font-medium text-muted-foreground">Comments</p>
              <p className="text-2xl font-bold">{user._count.comments}</p>
            </div>
            <div className="rounded-lg border p-4">
              <p className="text-sm font-medium text-muted-foreground">Created Visions</p>
              <p className="text-2xl font-bold">{user._count.createdVisions}</p>
            </div>
            <div className="rounded-lg border p-4">
              <p className="text-sm font-medium text-muted-foreground">Team Memberships</p>
              <p className="text-2xl font-bold">{user.teamMemberships.length}</p>
            </div>
          </div>

          {/* Team List */}
          {user.teamMemberships.length > 0 && (
            <div className="mt-6">
              <h4 className="text-sm font-medium mb-3">Your Teams</h4>
              <div className="flex flex-wrap gap-2">
                {user.teamMemberships.map((membership) => (
                  <div
                    key={membership.id}
                    className="inline-flex items-center rounded-full px-3 py-1 text-sm font-medium"
                    style={{
                      backgroundColor: membership.team.color
                        ? `${membership.team.color}20`
                        : 'hsl(var(--muted))',
                      color: membership.team.color || 'inherit',
                    }}
                  >
                    {membership.team.name}
                    <span className="ml-2 text-xs opacity-75">
                      ({membership.role.toLowerCase()})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
