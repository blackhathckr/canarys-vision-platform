'use client'

import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import {
  Zap,
  Clock,
  TrendingUp,
  FileStack,
  CheckCircle2,
  X,
  ArrowRight,
} from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { SectionHeading } from '../SectionHeading'
import { StaggerContainer, StaggerItem } from '../AnimatedSection'

const benefits = [
  {
    icon: <Zap className="size-6" />,
    title: 'Increased Efficiency',
    value: '65%',
    description: 'Reduction in coordination overhead',
  },
  {
    icon: <Clock className="size-6" />,
    title: 'Time Savings',
    value: '40+',
    description: 'Hours saved per month on reporting',
  },
  {
    icon: <TrendingUp className="size-6" />,
    title: 'Better Outcomes',
    value: '45%',
    description: 'Improvement in goal completion',
  },
  {
    icon: <FileStack className="size-6" />,
    title: 'Full Visibility',
    value: '100%',
    description: 'Transparency across all levels',
  },
]

const comparison = {
  before: [
    'Scattered spreadsheets and documents',
    'Email chains for status updates',
    'Manual progress tracking',
    'Siloed team communication',
    'Delayed visibility into blockers',
    'Inconsistent review processes',
  ],
  after: [
    'Centralized vision management',
    'Real-time progress dashboards',
    'Automated activity tracking',
    'Integrated collaboration hub',
    'Instant risk identification',
    'Structured approval workflows',
  ],
}

const workflowSteps = [
  {
    step: '01',
    title: 'Define Vision',
    description: 'Create your strategic vision with goals, milestones, and success metrics.',
  },
  {
    step: '02',
    title: 'Build Teams',
    description: 'Assign team members, define roles, and set up communication channels.',
  },
  {
    step: '03',
    title: 'Track Activities',
    description: 'Log daily activities, track progress, and maintain accountability.',
  },
  {
    step: '04',
    title: 'Review & Adapt',
    description: 'Conduct reviews, gather feedback, and adjust strategies as needed.',
  },
  {
    step: '05',
    title: 'Measure Impact',
    description: 'Analyze outcomes, celebrate wins, and capture lessons learned.',
  },
  {
    step: '06',
    title: 'Scale Success',
    description: 'Apply learnings to new visions and continuously improve processes.',
  },
]

export function TransformationBenefits() {
  const containerRef = useRef<HTMLDivElement>(null)
  const isInView = useInView(containerRef, { once: true, margin: '-100px' })

  return (
    <section id="benefits" className="relative py-20 lg:py-32">
      {/* Background */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-background via-muted/30 to-background" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          badge="Digital Transformation"
          badgeIcon={<Zap className="size-4" />}
          title="Transform How You"
          titleHighlight="Execute Strategy"
          description="Move from fragmented processes to a unified platform that drives alignment, accountability, and results."
        />

        {/* Benefits Stats */}
        <StaggerContainer className="mb-20 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map((benefit, index) => (
            <StaggerItem key={index}>
              <motion.div
                whileHover={{ scale: 1.05, y: -8 }}
                className="group relative overflow-hidden rounded-2xl border border-border bg-card p-6 text-center transition-all hover:shadow-xl"
              >
                {/* Background gradient */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-accent/5 opacity-0 transition-opacity group-hover:opacity-100" />

                <div className="relative">
                  <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-xl bg-primary/10 text-primary transition-all group-hover:bg-primary group-hover:text-primary-foreground">
                    {benefit.icon}
                  </div>
                  <motion.p
                    initial={{ scale: 0.5, opacity: 0 }}
                    whileInView={{ scale: 1, opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1, type: 'spring' }}
                    className="text-4xl font-bold text-primary"
                  >
                    {benefit.value}
                  </motion.p>
                  <p className="mt-1 font-medium">{benefit.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {benefit.description}
                  </p>
                </div>
              </motion.div>
            </StaggerItem>
          ))}
        </StaggerContainer>

        {/* Before/After Comparison */}
        <div ref={containerRef} className="mb-20">
          <h3 className="mb-8 text-center text-2xl font-bold">
            The Transformation
          </h3>
          <div className="grid gap-8 lg:grid-cols-2">
            {/* Before */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={isInView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.6 }}
              className="rounded-2xl border border-destructive/20 bg-destructive/5 p-6 lg:p-8"
            >
              <div className="mb-6 flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-full bg-destructive/10">
                  <X className="size-5 text-destructive" />
                </div>
                <h4 className="text-xl font-bold">Before Canarys Vision Platform</h4>
              </div>
              <ul className="space-y-3">
                {comparison.before.map((item, index) => (
                  <motion.li
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={isInView ? { opacity: 1, x: 0 } : {}}
                    transition={{ delay: 0.1 + index * 0.1 }}
                    className="flex items-start gap-3 text-muted-foreground"
                  >
                    <X className="mt-0.5 size-4 shrink-0 text-destructive" />
                    {item}
                  </motion.li>
                ))}
              </ul>
            </motion.div>

            {/* After */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={isInView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.6 }}
              className="rounded-2xl border border-green-500/20 bg-green-500/5 p-6 lg:p-8"
            >
              <div className="mb-6 flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-full bg-green-500/10">
                  <CheckCircle2 className="size-5 text-green-500" />
                </div>
                <h4 className="text-xl font-bold">With Canarys Vision Platform</h4>
              </div>
              <ul className="space-y-3">
                {comparison.after.map((item, index) => (
                  <motion.li
                    key={index}
                    initial={{ opacity: 0, x: 20 }}
                    animate={isInView ? { opacity: 1, x: 0 } : {}}
                    transition={{ delay: 0.1 + index * 0.1 }}
                    className="flex items-start gap-3"
                  >
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-green-500" />
                    {item}
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          </div>
        </div>

        {/* Workflow Timeline */}
        <div>
          <h3 className="mb-8 text-center text-2xl font-bold">
            Your Vision Journey
          </h3>
          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-4 top-0 hidden h-full w-0.5 bg-gradient-to-b from-primary via-primary/50 to-primary lg:left-1/2 lg:block lg:-translate-x-1/2" />

            <div className="space-y-8 lg:space-y-0">
              {workflowSteps.map((step, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-50px' }}
                  transition={{ delay: index * 0.1 }}
                  className={cn(
                    'relative flex flex-col lg:flex-row',
                    index % 2 === 0 ? 'lg:flex-row' : 'lg:flex-row-reverse'
                  )}
                >
                  {/* Step number */}
                  <div className="absolute left-0 flex size-9 items-center justify-center rounded-full border-4 border-background bg-primary text-sm font-bold text-primary-foreground lg:left-1/2 lg:-translate-x-1/2">
                    {index + 1}
                  </div>

                  {/* Content */}
                  <div
                    className={cn(
                      'ml-14 rounded-xl border border-border bg-card p-5 lg:ml-0 lg:w-[calc(50%-2rem)]',
                      index % 2 === 0 ? 'lg:mr-auto lg:pr-8' : 'lg:ml-auto lg:pl-8'
                    )}
                  >
                    <span className="text-xs font-bold uppercase tracking-wider text-primary">
                      Step {step.step}
                    </span>
                    <h4 className="mt-1 text-lg font-bold">{step.title}</h4>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {step.description}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5 }}
          className="mt-16 text-center"
        >
          <Button size="lg" asChild className="gap-2">
            <Link href="/login">
              Start Your Vision Journey
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </motion.div>
      </div>
    </section>
  )
}
