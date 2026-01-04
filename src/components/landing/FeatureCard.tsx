'use client'

import { motion } from 'framer-motion'
import { type LucideIcon } from 'lucide-react'
import { fadeInUp, cardHover, iconBounce, staggerItem } from './animations/scroll-animations'
import { cn } from '@/lib/utils'

interface FeatureCardProps {
  icon: LucideIcon
  title: string
  description: string
  variant?: 'default' | 'gradient' | 'glass' | 'bordered' | 'minimal'
  className?: string
}

/**
 * FeatureCard
 *
 * Animated feature card with icon, title, and description.
 * Supports multiple visual variants.
 */
export function FeatureCard({
  icon: Icon,
  title,
  description,
  variant = 'default',
  className = '',
}: FeatureCardProps) {
  return (
    <motion.div
      variants={staggerItem}
      whileHover={{ scale: 1.02, y: -4 }}
      className={cn(
        'group relative rounded-2xl p-6 transition-all duration-300',
        variant === 'default' && 'bg-card border border-border hover:shadow-xl hover:border-primary/30',
        variant === 'bordered' && 'border-2 border-border hover:border-primary bg-background',
        variant === 'gradient' && 'bg-gradient-to-br from-primary/5 via-transparent to-accent/5 border border-border hover:shadow-xl',
        variant === 'glass' && 'backdrop-blur-sm bg-background/50 border border-border/50 hover:border-primary/30',
        variant === 'minimal' && 'hover:bg-muted/50',
        className
      )}
    >
      {/* Icon */}
      <div
        className={cn(
          'mb-4 inline-flex size-12 items-center justify-center rounded-xl transition-all duration-300',
          'bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground',
          'group-hover:scale-110'
        )}
      >
        <Icon className="size-6" />
      </div>

      {/* Content */}
      <h3 className="mb-2 text-lg font-semibold tracking-tight">{title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed">
        {description}
      </p>

      {/* Hover glow effect */}
      {variant === 'default' && (
        <div className="absolute inset-0 -z-10 rounded-2xl bg-gradient-to-r from-primary/20 to-accent/20 opacity-0 blur-xl transition-opacity duration-300 group-hover:opacity-100" />
      )}
    </motion.div>
  )
}

/**
 * FeatureCardLarge
 *
 * Larger feature card with background decorations.
 */
interface LargeFeatureCardProps extends FeatureCardProps {
  features?: string[]
}

export function FeatureCardLarge({
  icon: Icon,
  title,
  description,
  features,
  className = '',
}: LargeFeatureCardProps) {
  return (
    <motion.div
      variants={staggerItem}
      className={cn(
        'relative overflow-hidden rounded-3xl bg-gradient-to-br from-muted/50 to-muted/30 p-8 lg:p-12',
        className
      )}
    >
      {/* Background decoration */}
      <div className="absolute -right-20 -top-20 size-40 rounded-full bg-primary/10 blur-3xl" />
      <div className="absolute -bottom-20 -left-20 size-40 rounded-full bg-accent/10 blur-3xl" />

      <div className="relative">
        {/* Icon */}
        <div className="mb-6 inline-flex size-16 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
          <Icon className="size-8" />
        </div>

        {/* Content */}
        <h3 className="mb-3 text-2xl font-bold tracking-tight lg:text-3xl">
          {title}
        </h3>
        <p className="mb-6 max-w-lg text-muted-foreground leading-relaxed">
          {description}
        </p>

        {/* Feature list */}
        {features && features.length > 0 && (
          <ul className="space-y-2">
            {features.map((feature, index) => (
              <li
                key={index}
                className="flex items-center gap-2 text-sm text-muted-foreground"
              >
                <span className="size-1.5 rounded-full bg-primary" />
                {feature}
              </li>
            ))}
          </ul>
        )}
      </div>
    </motion.div>
  )
}

/**
 * BentoCard
 *
 * Bento-style card for product/feature grids.
 */
interface BentoCardProps {
  icon: LucideIcon
  title: string
  description: string
  className?: string
  size?: 'sm' | 'md' | 'lg'
  gradient?: string
}

export function BentoCard({
  icon: Icon,
  title,
  description,
  className,
  size = 'md',
  gradient,
}: BentoCardProps) {
  return (
    <motion.div
      variants={staggerItem}
      whileHover={{ scale: 1.02, y: -4 }}
      className={cn(
        'group relative overflow-hidden rounded-2xl border border-border bg-card p-6 transition-all duration-300',
        'hover:border-primary/50 hover:shadow-2xl',
        size === 'sm' && 'p-5',
        size === 'lg' && 'p-8 lg:p-10',
        className
      )}
    >
      {/* Gradient background on hover */}
      <div
        className={cn(
          'absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100',
          gradient || 'bg-gradient-to-br from-primary/5 to-accent/5'
        )}
      />

      <div className="relative">
        {/* Icon */}
        <div
          className={cn(
            'mb-4 inline-flex items-center justify-center rounded-xl transition-all duration-300',
            'bg-muted text-foreground group-hover:bg-primary group-hover:text-primary-foreground',
            size === 'sm' && 'size-10',
            size === 'md' && 'size-12',
            size === 'lg' && 'size-14'
          )}
        >
          <Icon className={cn(size === 'sm' && 'size-5', size === 'md' && 'size-6', size === 'lg' && 'size-7')} />
        </div>

        {/* Content */}
        <h3
          className={cn(
            'mb-2 font-semibold tracking-tight',
            size === 'sm' && 'text-base',
            size === 'md' && 'text-lg',
            size === 'lg' && 'text-xl lg:text-2xl'
          )}
        >
          {title}
        </h3>
        <p
          className={cn(
            'text-muted-foreground leading-relaxed',
            size === 'sm' && 'text-xs',
            size === 'md' && 'text-sm',
            size === 'lg' && 'text-base'
          )}
        >
          {description}
        </p>
      </div>
    </motion.div>
  )
}

/**
 * StatCard
 *
 * Card for displaying statistics with animation.
 */
export function StatCard({
  value,
  label,
  suffix = '',
  icon: Icon,
  className = '',
}: {
  value: string | number
  label: string
  suffix?: string
  icon?: LucideIcon
  className?: string
}) {
  return (
    <motion.div
      variants={staggerItem}
      whileHover={{ scale: 1.05, y: -4 }}
      className={cn(
        'group flex flex-col items-center justify-center rounded-2xl border border-border bg-card p-6 text-center transition-all duration-300 hover:border-primary/30 hover:shadow-lg',
        className
      )}
    >
      {Icon && (
        <div className="mb-3 inline-flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-300">
          <Icon className="size-5" />
        </div>
      )}
      <span className="text-3xl font-bold text-primary sm:text-4xl">
        {value}
        {suffix && <span className="text-xl">{suffix}</span>}
      </span>
      <span className="mt-2 text-sm text-muted-foreground">{label}</span>
    </motion.div>
  )
}

/**
 * GlowCard
 *
 * Card with animated glow effect.
 */
export function GlowCard({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className={cn(
        'group relative rounded-2xl border border-border bg-card p-6 transition-all duration-300',
        className
      )}
    >
      {/* Animated glow */}
      <div className="absolute -inset-0.5 rounded-2xl bg-gradient-to-r from-primary via-accent to-primary opacity-0 blur-lg transition-opacity duration-500 group-hover:opacity-30" />
      <div className="relative">{children}</div>
    </motion.div>
  )
}
