'use client'

import { motion, type Variants } from 'framer-motion'
import { type ReactNode } from 'react'
import { fadeInUp, viewportConfig } from './animations/scroll-animations'

interface AnimatedSectionProps {
  children: ReactNode
  className?: string
  variants?: Variants
  delay?: number
  id?: string
}

/**
 * AnimatedSection
 *
 * Wrapper component that animates its children when they enter the viewport.
 * Uses Framer Motion's whileInView for scroll-triggered animations.
 */
export function AnimatedSection({
  children,
  className = '',
  variants = fadeInUp,
  delay = 0,
  id,
}: AnimatedSectionProps) {
  return (
    <motion.section
      id={id}
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={viewportConfig}
      variants={variants}
      transition={{ delay }}
    >
      {children}
    </motion.section>
  )
}

/**
 * AnimatedDiv
 *
 * Same as AnimatedSection but renders a div instead of section.
 */
export function AnimatedDiv({
  children,
  className = '',
  variants = fadeInUp,
  delay = 0,
}: Omit<AnimatedSectionProps, 'id'>) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={viewportConfig}
      variants={variants}
      transition={{ delay }}
    >
      {children}
    </motion.div>
  )
}

/**
 * StaggerContainer
 *
 * Container that staggers the animation of its children.
 */
export function StaggerContainer({
  children,
  className = '',
  staggerDelay = 0.1,
}: {
  children: ReactNode
  className?: string
  staggerDelay?: number
}) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={viewportConfig}
      variants={{
        hidden: { opacity: 0 },
        visible: {
          opacity: 1,
          transition: {
            staggerChildren: staggerDelay,
            delayChildren: 0.1,
          },
        },
      }}
    >
      {children}
    </motion.div>
  )
}

/**
 * StaggerItem
 *
 * Child component to be used inside StaggerContainer.
 */
export function StaggerItem({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <motion.div className={className} variants={fadeInUp}>
      {children}
    </motion.div>
  )
}
