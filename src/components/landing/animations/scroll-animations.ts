/**
 * Framer Motion Animation Variants for Landing Pages
 * @description Scroll-triggered animations, staggered reveals, and micro-interactions
 */

import type { Variants, Transition } from 'framer-motion'

// Easing curves for smooth animations
export const easings = {
  smooth: [0.22, 1, 0.36, 1],
  bounce: [0.68, -0.55, 0.265, 1.55],
  elastic: [0.175, 0.885, 0.32, 1.275],
  easeOut: [0, 0, 0.2, 1],
  easeIn: [0.4, 0, 1, 1],
} as const

// Base transitions
export const baseTransition: Transition = {
  duration: 0.6,
  ease: easings.smooth,
}

export const springTransition: Transition = {
  type: 'spring',
  stiffness: 100,
  damping: 15,
}

// Fade animations
export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.5, ease: easings.easeOut },
  },
}

export const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 60 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: easings.smooth },
  },
}

export const fadeInDown: Variants = {
  hidden: { opacity: 0, y: -60 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: easings.smooth },
  },
}

export const fadeInLeft: Variants = {
  hidden: { opacity: 0, x: -80 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.6, ease: easings.smooth },
  },
}

export const fadeInRight: Variants = {
  hidden: { opacity: 0, x: 80 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.6, ease: easings.smooth },
  },
}

// Scale animations
export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.5, ease: easings.easeOut },
  },
}

export const scaleInBounce: Variants = {
  hidden: { opacity: 0, scale: 0.5 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { type: 'spring', stiffness: 200, damping: 15 },
  },
}

// Container for staggered children
export const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1,
    },
  },
}

export const staggerContainerFast: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.05,
    },
  },
}

export const staggerContainerSlow: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.2,
    },
  },
}

// Item variants for staggered containers
export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: easings.smooth },
  },
}

export const staggerItemScale: Variants = {
  hidden: { opacity: 0, scale: 0.9, y: 20 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.4, ease: easings.easeOut },
  },
}

// Hero specific animations
export const heroTextReveal: Variants = {
  hidden: { opacity: 0, y: 100, rotateX: -80 },
  visible: {
    opacity: 1,
    y: 0,
    rotateX: 0,
    transition: { duration: 0.8, ease: easings.smooth },
  },
}

export const heroImageFloat: Variants = {
  hidden: { opacity: 0, y: 100, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 1,
      ease: easings.smooth,
      delay: 0.3,
    },
  },
}

// Card hover animations
export const cardHover = {
  rest: {
    scale: 1,
    y: 0,
    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
  },
  hover: {
    scale: 1.02,
    y: -8,
    boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.25)',
    transition: { duration: 0.3, ease: easings.easeOut },
  },
}

// Button animations
export const buttonHover = {
  rest: { scale: 1 },
  hover: { scale: 1.02 },
  tap: { scale: 0.98 },
}

export const buttonPulse: Variants = {
  initial: { scale: 1 },
  pulse: {
    scale: [1, 1.05, 1],
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
}

// Icon bounce effect
export const iconBounce: Variants = {
  rest: { y: 0 },
  hover: {
    y: -4,
    transition: {
      type: 'spring',
      stiffness: 400,
      damping: 10,
    },
  },
}

// Floating animation for decorative elements
export const floatingAnimation = {
  initial: { y: 0 },
  float: {
    y: [-10, 10, -10],
    transition: {
      duration: 4,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
}

export const floatingSlow = {
  y: [-20, 20, -20],
  transition: {
    duration: 6,
    repeat: Infinity,
    ease: 'easeInOut',
  },
}

export const floatingFast = {
  y: [-15, 15, -15],
  transition: {
    duration: 3,
    repeat: Infinity,
    ease: 'easeInOut',
  },
}

// Rotate animation
export const rotateIn: Variants = {
  hidden: { opacity: 0, rotate: -180, scale: 0 },
  visible: {
    opacity: 1,
    rotate: 0,
    scale: 1,
    transition: { duration: 0.6, ease: easings.bounce },
  },
}

// Blur fade animation
export const blurFadeIn: Variants = {
  hidden: { opacity: 0, filter: 'blur(10px)' },
  visible: {
    opacity: 1,
    filter: 'blur(0px)',
    transition: { duration: 0.6, ease: easings.easeOut },
  },
}

// Slide and fade for sections
export const slideUpSection: Variants = {
  hidden: { opacity: 0, y: 80 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: easings.smooth },
  },
}

// Slide in from bottom with spring
export const slideInBottom: Variants = {
  hidden: { opacity: 0, y: 60 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: 'spring',
      stiffness: 100,
      damping: 15,
    },
  },
}

// Pulse animation for badges/highlights
export const pulse: Variants = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.4,
      ease: 'easeOut',
    },
  },
}

// Gradient shimmer (for loading states or highlights)
export const shimmer = {
  initial: { backgroundPosition: '-200% 0' },
  animate: {
    backgroundPosition: '200% 0',
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: 'linear',
    },
  },
}

// 3D perspective animations
export const perspectiveIn: Variants = {
  hidden: {
    opacity: 0,
    rotateY: 25,
    rotateX: 10,
    scale: 0.9,
  },
  visible: {
    opacity: 1,
    rotateY: 0,
    rotateX: 0,
    scale: 1,
    transition: { duration: 0.8, ease: easings.smooth },
  },
}

// Orb animations for background decorations
export const orbPulse = {
  scale: [1, 1.1, 1],
  opacity: [0.3, 0.5, 0.3],
  transition: {
    duration: 4,
    repeat: Infinity,
    ease: 'easeInOut',
  },
}

export const orbFloat = {
  y: [-30, 30, -30],
  x: [-20, 20, -20],
  transition: {
    duration: 8,
    repeat: Infinity,
    ease: 'easeInOut',
  },
}

// Export viewport settings for useInView
export const viewportSettings = {
  once: true,
  margin: '-100px',
  amount: 0.3,
}

export const viewportSettingsEager = {
  once: true,
  margin: '-50px',
  amount: 0.1,
}

export const viewportConfig = {
  once: true,
  amount: 0.2,
  margin: '-50px',
}
