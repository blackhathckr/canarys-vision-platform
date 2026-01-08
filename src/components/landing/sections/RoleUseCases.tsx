'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Shield,
  Target,
  Users,
  Eye,
  BarChart3,
  Calendar,
  MessageSquare,
  Settings,
  FileText,
  CheckCircle2,
  ClipboardList,
  Award,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { SectionHeading } from '../SectionHeading'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

interface RoleData {
  id: string
  label: string
  icon: React.ReactNode
  title: string
  description: string
  features: {
    icon: React.ReactNode
    title: string
    description: string
  }[]
}

const roles: RoleData[] = [
  {
    id: 'admin',
    label: 'Admin',
    icon: <Shield className="size-4" />,
    title: 'Platform Administrators',
    description:
      'Complete control over the platform with powerful management tools and organization-wide analytics.',
    features: [
      {
        icon: <Users className="size-5" />,
        title: 'User Management',
        description: 'Manage users, teams, and access permissions with role-based controls.',
      },
      {
        icon: <Settings className="size-5" />,
        title: 'System Configuration',
        description: 'Customize workflows, templates, and organization-wide settings.',
      },
      {
        icon: <BarChart3 className="size-5" />,
        title: 'Organization Analytics',
        description: 'Bird\'s eye view of all visions, teams, and progress across the org.',
      },
      {
        icon: <Award className="size-5" />,
        title: 'Compliance & Audit',
        description: 'Full audit trails and compliance reporting for governance.',
      },
    ],
  },
  {
    id: 'leader',
    label: 'Vision Leader',
    icon: <Target className="size-4" />,
    title: 'Vision Leaders',
    description:
      'Tools to create, manage, and drive strategic visions from conception to completion.',
    features: [
      {
        icon: <Target className="size-5" />,
        title: 'Vision Creation',
        description: 'Define visions with goals, milestones, and success metrics.',
      },
      {
        icon: <Users className="size-5" />,
        title: 'Team Assignment',
        description: 'Build teams, assign roles, and delegate responsibilities.',
      },
      {
        icon: <BarChart3 className="size-5" />,
        title: 'Progress Tracking',
        description: 'Real-time dashboards showing vision progress and team performance.',
      },
      {
        icon: <Eye className="size-5" />,
        title: 'Review Management',
        description: 'Conduct reviews, provide feedback, and approve submissions.',
      },
    ],
  },
  {
    id: 'member',
    label: 'Team Member',
    icon: <Users className="size-4" />,
    title: 'Team Members',
    description:
      'Focused workspace to track personal activities, collaborate, and contribute to team goals.',
    features: [
      {
        icon: <ClipboardList className="size-5" />,
        title: 'Activity Logging',
        description: 'Log daily activities and track personal progress against goals.',
      },
      {
        icon: <MessageSquare className="size-5" />,
        title: 'Collaboration',
        description: 'Communicate with team members and participate in discussions.',
      },
      {
        icon: <Calendar className="size-5" />,
        title: 'Task Management',
        description: 'View assigned tasks, deadlines, and upcoming milestones.',
      },
      {
        icon: <FileText className="size-5" />,
        title: 'Document Access',
        description: 'Access shared documents, templates, and resources.',
      },
    ],
  },
  {
    id: 'reviewer',
    label: 'Reviewer',
    icon: <Eye className="size-4" />,
    title: 'Reviewers',
    description:
      'Streamlined review workflows for evaluating submissions and providing structured feedback.',
    features: [
      {
        icon: <ClipboardList className="size-5" />,
        title: 'Review Queue',
        description: 'Organized queue of pending reviews with priority indicators.',
      },
      {
        icon: <CheckCircle2 className="size-5" />,
        title: 'Approval Workflows',
        description: 'Multi-level approval processes with delegation support.',
      },
      {
        icon: <MessageSquare className="size-5" />,
        title: 'Feedback Tools',
        description: 'Structured feedback forms and inline commenting.',
      },
      {
        icon: <BarChart3 className="size-5" />,
        title: 'Review Analytics',
        description: 'Track review turnaround times and quality metrics.',
      },
    ],
  },
]

export function RoleUseCases() {
  const [activeRole, setActiveRole] = useState('leader')

  return (
    <section id="roles" className="py-20 lg:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          badge="For Everyone"
          badgeIcon={<Users className="size-4" />}
          title="Designed for Every"
          titleHighlight="Stakeholder"
          description="Whether you're an administrator, vision leader, team member, or reviewer, Canarys Vision Platform has the tools you need."
        />

        <Tabs
          value={activeRole}
          onValueChange={setActiveRole}
          className="w-full"
        >
          {/* Role Tabs */}
          <TabsList className="mx-auto mb-12 flex h-auto flex-wrap justify-center gap-2 bg-transparent p-0">
            {roles.map((role) => (
              <TabsTrigger
                key={role.id}
                value={role.id}
                className={cn(
                  'flex items-center gap-2 rounded-full border px-4 py-2.5 transition-all',
                  'data-[state=inactive]:border-border data-[state=inactive]:bg-background',
                  'data-[state=active]:border-primary data-[state=active]:bg-primary data-[state=active]:text-primary-foreground'
                )}
              >
                {role.icon}
                <span className="hidden sm:inline">{role.label}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          {/* Role Content */}
          {roles.map((role) => (
            <TabsContent key={role.id} value={role.id} className="mt-0">
              <AnimatePresence mode="wait">
                <motion.div
                  key={role.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                  className="grid gap-8 lg:grid-cols-2"
                >
                  {/* Role Info */}
                  <div className="rounded-2xl bg-gradient-to-br from-primary/5 to-accent/5 p-8 lg:p-10">
                    <div className="mb-6 inline-flex size-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
                      {role.icon}
                    </div>
                    <h3 className="text-2xl font-bold lg:text-3xl">{role.title}</h3>
                    <p className="mt-3 text-muted-foreground">{role.description}</p>

                    {/* Stats/highlights */}
                    <div className="mt-8 grid grid-cols-2 gap-4">
                      <div className="rounded-xl bg-background/50 p-4">
                        <p className="text-2xl font-bold text-primary">100%</p>
                        <p className="text-sm text-muted-foreground">Tailored Experience</p>
                      </div>
                      <div className="rounded-xl bg-background/50 p-4">
                        <p className="text-2xl font-bold text-primary">24/7</p>
                        <p className="text-sm text-muted-foreground">Access Available</p>
                      </div>
                    </div>
                  </div>

                  {/* Features Grid */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    {role.features.map((feature, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="group rounded-xl border border-border bg-card p-5 transition-all hover:border-primary/30 hover:shadow-md"
                      >
                        <div className="mb-3 flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary transition-all group-hover:bg-primary group-hover:text-primary-foreground">
                          {feature.icon}
                        </div>
                        <h4 className="font-semibold">{feature.title}</h4>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {feature.description}
                        </p>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </section>
  )
}
