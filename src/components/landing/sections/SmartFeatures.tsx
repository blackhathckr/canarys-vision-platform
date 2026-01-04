'use client'

import { motion } from 'framer-motion'
import {
  Brain,
  Sparkles,
  Lightbulb,
  TrendingUp,
  PieChart,
  Target,
  MessageSquare,
  Zap,
  CheckCircle2,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { StaggerContainer, StaggerItem } from '../AnimatedSection'

const smartFeatures = [
  {
    icon: <Lightbulb className="size-5" />,
    title: 'Goal Recommendations',
    description: 'Get AI-powered suggestions for goals based on your vision and industry benchmarks.',
    color: 'from-amber-500/20 to-orange-500/20',
  },
  {
    icon: <TrendingUp className="size-5" />,
    title: 'Progress Insights',
    description: 'Automated analysis of team progress with trend detection and early warnings.',
    color: 'from-green-500/20 to-emerald-500/20',
  },
  {
    icon: <PieChart className="size-5" />,
    title: 'Smart Analytics',
    description: 'Visual dashboards with drill-down capabilities and custom report generation.',
    color: 'from-blue-500/20 to-cyan-500/20',
  },
  {
    icon: <Target className="size-5" />,
    title: 'Milestone Optimization',
    description: 'Intelligent milestone suggestions based on historical performance data.',
    color: 'from-purple-500/20 to-violet-500/20',
  },
  {
    icon: <MessageSquare className="size-5" />,
    title: 'Collaboration Insights',
    description: 'Identify communication patterns and suggest team engagement improvements.',
    color: 'from-pink-500/20 to-rose-500/20',
  },
  {
    icon: <Zap className="size-5" />,
    title: 'Bottleneck Detection',
    description: 'Automatically identify workflow bottlenecks and suggest optimizations.',
    color: 'from-yellow-500/20 to-amber-500/20',
  },
  {
    icon: <Brain className="size-5" />,
    title: 'Risk Prediction',
    description: 'Predictive analysis to identify potential risks before they impact progress.',
    color: 'from-indigo-500/20 to-blue-500/20',
  },
  {
    icon: <Sparkles className="size-5" />,
    title: 'Smart Summaries',
    description: 'Auto-generated progress summaries and executive reports for stakeholders.',
    color: 'from-teal-500/20 to-cyan-500/20',
  },
]

export function SmartFeatures() {
  return (
    <section id="smart" className="relative overflow-hidden py-20 lg:py-32">
      {/* Background */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-b from-muted/50 via-background to-background" />
        <motion.div
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{ duration: 10, repeat: Infinity }}
          className="absolute left-1/2 top-1/2 size-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/5 blur-3xl"
        />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-16 lg:grid-cols-2 lg:gap-20">
          {/* Left Content */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            {/* Badge */}
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5">
              <Brain className="size-4 text-primary" />
              <span className="text-sm font-medium text-primary">Smart Platform</span>
            </div>

            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
              Powered by{' '}
              <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                Intelligence
              </span>
            </h2>

            <p className="mt-4 text-lg text-muted-foreground">
              Our platform uses advanced analytics and smart automation to help you
              achieve your strategic visions faster and more efficiently.
            </p>

            {/* Dashboard Preview */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              className="mt-8 rounded-2xl border border-border bg-card p-6 shadow-lg"
            >
              <div className="mb-4 flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-full bg-primary/10">
                  <Sparkles className="size-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium">Smart Insights</p>
                  <p className="text-xs text-muted-foreground">Real-time Analysis</p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="rounded-lg bg-muted/50 p-3">
                  <p className="text-sm text-muted-foreground">
                    "Your team is on track to complete Q4 goals 2 weeks ahead of schedule"
                  </p>
                </div>
                <div className="rounded-lg border border-primary/10 bg-primary/5 p-3">
                  <p className="text-sm">
                    Key insights from this week:
                  </p>
                  <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
                    <li className="flex items-center gap-2">
                      <span className="size-1.5 rounded-full bg-primary" />
                      Activity completion rate up 15%
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="size-1.5 rounded-full bg-primary" />
                      3 milestones ahead of schedule
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="size-1.5 rounded-full bg-primary" />
                      Team engagement increased 20%
                    </li>
                  </ul>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                <span>Updated just now</span>
                <span className="flex items-center gap-1">
                  <Zap className="size-3 text-primary" />
                  Powered by Smart Analytics
                </span>
              </div>
            </motion.div>

            {/* Key Metric */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.4 }}
              className="mt-6 flex items-center gap-4 rounded-xl border border-border bg-muted/30 p-4"
            >
              <div className="flex size-12 items-center justify-center rounded-full bg-accent/10">
                <TrendingUp className="size-6 text-accent" />
              </div>
              <div>
                <p className="font-medium">40% Faster Goal Achievement</p>
                <p className="text-sm text-muted-foreground">
                  Teams using smart features reach goals faster
                </p>
              </div>
            </motion.div>
          </motion.div>

          {/* Right Features Grid */}
          <StaggerContainer className="grid gap-4 sm:grid-cols-2">
            {smartFeatures.map((feature, index) => (
              <StaggerItem key={index}>
                <motion.div
                  whileHover={{ scale: 1.02, y: -4 }}
                  className={cn(
                    'group relative overflow-hidden rounded-xl border border-border p-5 transition-all duration-300',
                    'hover:border-primary/30 hover:shadow-lg'
                  )}
                >
                  {/* Gradient background */}
                  <div
                    className={cn(
                      'absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100',
                      `bg-gradient-to-br ${feature.color}`
                    )}
                  />

                  <div className="relative">
                    <div className="mb-3 flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary transition-all group-hover:bg-primary group-hover:text-primary-foreground">
                      {feature.icon}
                    </div>
                    <h3 className="font-semibold">{feature.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {feature.description}
                    </p>
                  </div>
                </motion.div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>

        {/* Bottom Note */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.6 }}
          className="mt-16 text-center"
        >
          <div className="inline-flex items-center gap-2 rounded-full bg-muted/50 px-4 py-2 text-sm text-muted-foreground">
            <CheckCircle2 className="size-4 text-green-500" />
            Smart features continuously improve based on your team's patterns and feedback
          </div>
        </motion.div>
      </div>
    </section>
  )
}
