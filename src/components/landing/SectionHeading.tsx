'use client'

import { motion } from 'framer-motion'
import { fadeInUp, viewportConfig } from './animations/scroll-animations'
import { cn } from '@/lib/utils'

interface SectionHeadingProps {
  badge?: string
  badgeIcon?: React.ReactNode
  title: string
  titleHighlight?: string
  description?: string
  align?: 'left' | 'center'
  className?: string
}

/**
 * SectionHeading
 *
 * Consistent section header with optional badge, title with highlight, and description.
 * Animates in when scrolled into view.
 */
export function SectionHeading({
  badge,
  badgeIcon,
  title,
  titleHighlight,
  description,
  align = 'center',
  className,
}: SectionHeadingProps) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={viewportConfig}
      variants={fadeInUp}
      className={cn(
        'mb-12 lg:mb-16',
        align === 'center' && 'text-center',
        className
      )}
    >
      {/* Badge */}
      {badge && (
        <div
          className={cn(
            'mb-4 inline-flex items-center gap-2 rounded-full border border-border bg-muted/50 px-4 py-1.5',
            align === 'center' && 'mx-auto'
          )}
        >
          {badgeIcon && (
            <span className="text-primary">{badgeIcon}</span>
          )}
          <span className="text-sm font-medium text-muted-foreground">
            {badge}
          </span>
        </div>
      )}

      {/* Title */}
      <h2
        className={cn(
          'text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl',
          align === 'center' && 'mx-auto max-w-3xl'
        )}
      >
        {title}
        {titleHighlight && (
          <>
            {' '}
            <span className="bg-gradient-to-r from-primary via-primary/80 to-accent bg-clip-text text-transparent">
              {titleHighlight}
            </span>
          </>
        )}
      </h2>

      {/* Description */}
      {description && (
        <p
          className={cn(
            'mt-4 text-lg text-muted-foreground lg:text-xl',
            align === 'center' && 'mx-auto max-w-2xl'
          )}
        >
          {description}
        </p>
      )}
    </motion.div>
  )
}

/**
 * SectionHeadingCompact
 *
 * Compact version for smaller sections.
 */
export function SectionHeadingCompact({
  title,
  description,
  className,
}: {
  title: string
  description?: string
  className?: string
}) {
  return (
    <div className={cn('mb-8', className)}>
      <h3 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h3>
      {description && (
        <p className="mt-2 text-muted-foreground">{description}</p>
      )}
    </div>
  )
}
