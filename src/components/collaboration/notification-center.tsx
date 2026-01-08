'use client';

/**
 * NotificationCenter Component
 *
 * Sheet-based notification center with unread badge.
 * Uses shadcn Sheet component for a slide-out panel.
 */

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { format, formatDistanceToNow, startOfDay, endOfDay } from 'date-fns';
import Lottie from 'lottie-react';
import {
  Bell,
  Loader2,
  Check,
  CheckCheck,
  Trash2,
  AtSign,
  MessageSquare,
  UserPlus,
  AlertTriangle,
  FileText,
  Target,
  Activity,
  Info,
  CalendarIcon,
} from 'lucide-react';
import { toast } from 'sonner';

import notificationsLottie from '@/assets/lotties/notifications.json';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetTrigger,
} from '@/components/ui/sheet';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';

interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  actionUrl?: string | null;
  isRead: boolean;
  createdAt: string;
  readAt?: string | null;
}

const typeIcons: Record<string, React.ElementType> = {
  MENTION: AtSign,
  COMMENT: MessageSquare,
  ASSIGNMENT: UserPlus,
  RISK_ALERT: AlertTriangle,
  CHALLENGE_UPDATE: AlertTriangle,
  REVIEW_DUE: FileText,
  MILESTONE_ACHIEVED: Target,
  ACTIVITY_COMPLETED: Activity,
  SYSTEM: Info,
};

const typeColors: Record<string, string> = {
  MENTION: 'text-blue-500',
  COMMENT: 'text-purple-500',
  ASSIGNMENT: 'text-green-500',
  RISK_ALERT: 'text-red-500',
  CHALLENGE_UPDATE: 'text-amber-500',
  REVIEW_DUE: 'text-orange-500',
  MILESTONE_ACHIEVED: 'text-emerald-500',
  ACTIVITY_COMPLETED: 'text-teal-500',
  SYSTEM: 'text-gray-500',
};

export function NotificationCenter() {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isMarkingRead, setIsMarkingRead] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  // Fetch notifications for selected date
  const fetchNotifications = useCallback(async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams({
        limit: '50',
        dateFrom: startOfDay(selectedDate).toISOString(),
        dateTo: endOfDay(selectedDate).toISOString(),
      });
      const response = await fetch(`/api/notifications?${params}`);
      if (!response.ok) throw new Error('Failed to fetch notifications');
      const data = await response.json();
      setNotifications(data.notifications);
      setUnreadCount(data.unreadCount);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setIsLoading(false);
    }
  }, [selectedDate]);

  // Fetch unread count periodically
  const fetchUnreadCount = useCallback(async () => {
    try {
      const response = await fetch('/api/notifications/count');
      if (!response.ok) return;
      const data = await response.json();
      setUnreadCount(data.unreadCount);
    } catch (error) {
      console.error('Error fetching unread count:', error);
    }
  }, []);

  // Initial fetch and polling
  useEffect(() => {
    fetchUnreadCount();

    // Poll for new notifications every 30 seconds
    const interval = setInterval(fetchUnreadCount, 30000);
    return () => clearInterval(interval);
  }, [fetchUnreadCount]);

  // Fetch full list when opening or date changes
  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
    }
  }, [isOpen, fetchNotifications, selectedDate]);

  // Mark single notification as read
  const markAsRead = async (id: string) => {
    try {
      const response = await fetch(`/api/notifications/${id}`, {
        method: 'PUT',
      });
      if (!response.ok) throw new Error('Failed to mark as read');

      setNotifications((prev) =>
        prev.map((n) =>
          n.id === id ? { ...n, isRead: true, readAt: new Date().toISOString() } : n
        )
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  // Mark all as read
  const markAllAsRead = async () => {
    try {
      setIsMarkingRead(true);
      const response = await fetch('/api/notifications', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ markAll: true }),
      });
      if (!response.ok) throw new Error('Failed to mark all as read');

      const data = await response.json();
      setNotifications((prev) =>
        prev.map((n) => ({ ...n, isRead: true, readAt: new Date().toISOString() }))
      );
      setUnreadCount(data.unreadCount);
      toast.success('All notifications marked as read');
    } catch (error) {
      console.error('Error marking all as read:', error);
      toast.error('Failed to mark all as read');
    } finally {
      setIsMarkingRead(false);
    }
  };

  // Delete notification
  const deleteNotification = async (id: string) => {
    try {
      const response = await fetch(`/api/notifications/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete notification');

      const wasUnread = notifications.find((n) => n.id === id)?.isRead === false;
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      if (wasUnread) {
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }
    } catch (error) {
      console.error('Error deleting notification:', error);
      toast.error('Failed to delete notification');
    }
  };

  // Handle notification click
  const handleNotificationClick = (notification: Notification) => {
    if (!notification.isRead) {
      markAsRead(notification.id);
    }
    if (notification.actionUrl) {
      setIsOpen(false);
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <Badge
              variant="destructive"
              className="absolute -top-1 -right-1 h-5 min-w-[20px] px-1 text-xs"
            >
              {unreadCount > 99 ? '99+' : unreadCount}
            </Badge>
          )}
        </Button>
      </SheetTrigger>

      <SheetContent className="w-full sm:max-w-md p-0 flex flex-col">
        {/* Header */}
        <SheetHeader className="px-4 py-4 border-b">
          <div className="flex items-center justify-between">
            <div>
              <SheetTitle className="text-left">Notifications</SheetTitle>
              <SheetDescription className="text-left">
                {unreadCount > 0
                  ? `You have ${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}`
                  : 'All caught up!'}
              </SheetDescription>
            </div>
            {unreadCount > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={markAllAsRead}
                disabled={isMarkingRead}
                className="text-xs shrink-0"
              >
                {isMarkingRead ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <>
                    <CheckCheck className="h-3 w-3 mr-1" />
                    Mark all read
                  </>
                )}
              </Button>
            )}
          </div>

          {/* Date Picker */}
          <div className="pt-2">
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-start text-left font-normal"
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {format(selectedDate, 'EEEE, MMMM d, yyyy')}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={(date) => date && setSelectedDate(date)}
                  disabled={(date) => date > new Date()}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>
        </SheetHeader>

        {/* Notifications List */}
        <ScrollArea className="flex-1">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <Lottie
                animationData={notificationsLottie}
                loop
                autoplay
                className="w-32 h-32"
              />
              <p className="mt-2 text-sm text-muted-foreground animate-pulse">
                Loading notifications...
              </p>
            </div>
          ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12">
              <Lottie
                animationData={notificationsLottie}
                loop
                autoplay
                className="w-32 h-32"
              />
              <p className="mt-2 font-medium">No notifications</p>
              <p className="text-sm text-muted-foreground text-center px-4">
                No notifications for {format(selectedDate, 'MMMM d, yyyy')}
              </p>
            </div>
          ) : (
            <div className="divide-y">
              {notifications.map((notification) => {
                const Icon = typeIcons[notification.type] || Info;
                const iconColor = typeColors[notification.type] || 'text-gray-500';

                const content = (
                  <div
                    className={cn(
                      'flex gap-4 px-4 py-4 hover:bg-muted/50 transition-colors cursor-pointer',
                      !notification.isRead && 'bg-accent/30'
                    )}
                    onClick={() => handleNotificationClick(notification)}
                  >
                    <div
                      className={cn(
                        'flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted',
                        iconColor
                      )}
                    >
                      <Icon className="h-5 w-5" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p
                          className={cn(
                            'text-sm font-medium',
                            !notification.isRead && 'text-foreground'
                          )}
                        >
                          {notification.title}
                        </p>
                        <div className="flex items-center gap-1 shrink-0">
                          {!notification.isRead && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                              onClick={(e) => {
                                e.stopPropagation();
                                markAsRead(notification.id);
                              }}
                            >
                              <Check className="h-4 w-4" />
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-muted-foreground hover:text-destructive"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteNotification(notification.id);
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>

                      <p className="text-sm text-muted-foreground mt-1">
                        {notification.message}
                      </p>

                      <p className="text-xs text-muted-foreground mt-2">
                        {formatDistanceToNow(new Date(notification.createdAt), {
                          addSuffix: true,
                        })}
                      </p>
                    </div>
                  </div>
                );

                if (notification.actionUrl) {
                  return (
                    <Link
                      key={notification.id}
                      href={notification.actionUrl}
                      className="block"
                    >
                      {content}
                    </Link>
                  );
                }

                return <div key={notification.id}>{content}</div>;
              })}
            </div>
          )}
        </ScrollArea>

        {/* Footer */}
        <div className="border-t p-4">
          <Button
            variant="outline"
            className="w-full"
            onClick={() => setIsOpen(false)}
            asChild
          >
            <Link href="/notifications">View all notifications</Link>
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
