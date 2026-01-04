'use client'

import { motion } from 'framer-motion'
import {
  Target,
  Users,
  BarChart3,
  Calendar,
  MessageSquare,
  FileCheck,
  Shield,
  Zap,
  Bell,
  Settings,
  Eye,
  CheckCircle2,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { SectionHeading } from '../SectionHeading'
import { StaggerContainer, StaggerItem } from '../AnimatedSection'
import { FeatureCard } from '../FeatureCard'

const features = [
  {
    icon: Target,
    title: 'Vision Management',
    description:
      'Create, organize, and track strategic visions with hierarchical goal structures and milestone tracking.',
  },
  {
    icon: FileCheck,
    title: 'Activity Tracking',
    description:
      'Log daily activities, track progress against goals, and maintain accountability across your team.',
  },
  {
    icon: Users,
    title: 'Team Collaboration',
    description:
      'Assign roles, manage team members, and foster collaboration with integrated communication tools.',
  },
  {
    icon: Eye,
    title: 'Review Workflows',
    description:
      'Structured review processes with approval workflows, feedback cycles, and audit trails.',
  },
  {
    icon: BarChart3,
    title: 'Analytics Dashboard',
    description:
      'Real-time insights into progress, team performance, and goal completion rates with visual reports.',
  },
  {
    icon: Calendar,
    title: 'Timeline Planning',
    description:
      'Visual timeline views for planning milestones, deadlines, and key deliverables.',
  },
  {
    icon: Bell,
    title: 'Smart Notifications',
    description:
      'Automated reminders for deadlines, reviews, and important milestones to keep everyone aligned.',
  },
  {
    icon: MessageSquare,
    title: 'Communication Hub',
    description:
      'Centralized messaging with @mentions, threaded discussions, and file sharing.',
  },
  {
    icon: Shield,
    title: 'Risk Management',
    description:
      'Identify, assess, and mitigate risks with structured tracking and escalation workflows.',
  },
  {
    icon: Zap,
    title: 'Challenge Tracking',
    description:
      'Document and resolve challenges with collaborative problem-solving and lessons learned.',
  },
  {
    icon: Settings,
    title: 'Flexible Configuration',
    description:
      'Customize workflows, forms, and processes to match your organization\'s unique requirements.',
  },
  {
    icon: CheckCircle2,
    title: 'Progress Validation',
    description:
      'Built-in validation checks to ensure activities align with vision objectives and standards.',
  },
]

export function FeaturesGrid() {
  return (
    <section id="features" className="py-20 lg:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          badge="Platform Features"
          badgeIcon={<Target className="size-4" />}
          title="Everything You Need to"
          titleHighlight="Execute Your Vision"
          description="A comprehensive suite of tools designed to streamline every aspect of strategic vision management."
        />

        <StaggerContainer className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {features.map((feature, index) => (
            <StaggerItem key={index}>
              <FeatureCard
                icon={feature.icon}
                title={feature.title}
                description={feature.description}
                variant="default"
              />
            </StaggerItem>
          ))}
        </StaggerContainer>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5 }}
          className="mt-16 text-center"
        >
          <p className="text-muted-foreground">
            And many more features to discover.{' '}
            <a href="#smart" className="font-medium text-primary hover:underline">
              See how smart features enhance everything →
            </a>
          </p>
        </motion.div>
      </div>
    </section>
  )
}
