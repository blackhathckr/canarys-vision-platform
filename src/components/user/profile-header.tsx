/**
 * Profile Header Component
 *
 * Displays user avatar, name, role, and basic info.
 */

'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { UserRole, getRoleLabel, getRoleColor } from '@/lib/constants/roles';
import { format } from 'date-fns';
import { IconShield, IconCalendar, IconMail } from '@tabler/icons-react';

interface ProfileHeaderProps {
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    avatar?: string | null;
    role: UserRole;
    isActive: boolean;
    lastLogin?: Date | null;
    createdAt: Date;
  };
}

/**
 * Get user initials from first and last name
 */
function getInitials(firstName: string, lastName: string): string {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

export function ProfileHeader({ user }: ProfileHeaderProps) {
  const roleLabel = getRoleLabel(user.role);
  const roleColor = getRoleColor(user.role);

  return (
    <Card>
      <CardContent className="py-6">
        <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
          {/* Avatar */}
          <Avatar className="h-24 w-24 border-4 border-background shadow-lg">
            <AvatarImage
              src={user.avatar || undefined}
              alt={`${user.firstName} ${user.lastName}`}
            />
            <AvatarFallback className="text-2xl font-semibold bg-primary/10 text-primary">
              {getInitials(user.firstName, user.lastName)}
            </AvatarFallback>
          </Avatar>

          {/* User Info */}
          <div className="flex-1 space-y-3">
            <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4">
              <h2 className="text-2xl font-bold">
                {user.firstName} {user.lastName}
              </h2>
              <div className="flex items-center gap-2">
                <Badge
                  variant="secondary"
                  className="text-xs font-medium"
                  style={{
                    backgroundColor: `${roleColor}20`,
                    color: roleColor,
                    borderColor: roleColor,
                  }}
                >
                  <IconShield className="mr-1 size-3" />
                  {roleLabel}
                </Badge>
                {user.isActive ? (
                  <Badge variant="secondary" className="bg-green-100 text-green-700 border-green-200">
                    Active
                  </Badge>
                ) : (
                  <Badge variant="secondary" className="bg-red-100 text-red-700 border-red-200">
                    Inactive
                  </Badge>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <IconMail className="size-4" />
                <span>{user.email}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <IconCalendar className="size-4" />
                <span>Joined {format(new Date(user.createdAt), 'MMMM yyyy')}</span>
              </div>
              {user.lastLogin && (
                <div className="flex items-center gap-1.5">
                  <span className="text-xs">
                    Last login: {format(new Date(user.lastLogin), 'MMM d, yyyy h:mm a')}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
