/**
 * Landing Page Components
 *
 * Reusable animated components for the landing page
 */

// Shared components
export {
  AnimatedSection,
  AnimatedDiv,
  StaggerContainer,
  StaggerItem,
} from './AnimatedSection'

export { SectionHeading, SectionHeadingCompact } from './SectionHeading'

export {
  FeatureCard,
  FeatureCardLarge,
  BentoCard,
  StatCard,
  GlowCard,
} from './FeatureCard'

// Section components
export {
  LandingHeader,
  HeroSection,
  FeaturesGrid,
  SmartFeatures,
  RoleUseCases,
  TransformationBenefits,
  LandingFooter,
} from './sections'

// Animation variants and utilities
export {
  // Core animations
  fadeIn,
  fadeInUp,
  fadeInDown,
  fadeInLeft,
  fadeInRight,
  scaleIn,
  scaleInBounce,
  // Stagger animations
  staggerContainer,
  staggerContainerFast,
  staggerContainerSlow,
  staggerItem,
  staggerItemScale,
  // Hero animations
  heroTextReveal,
  heroImageFloat,
  // Interactive animations
  cardHover,
  buttonHover,
  buttonPulse,
  iconBounce,
  // Decorative animations
  floatingAnimation,
  floatingSlow,
  floatingFast,
  orbPulse,
  orbFloat,
  // Other animations
  rotateIn,
  blurFadeIn,
  slideUpSection,
  slideInBottom,
  pulse,
  shimmer,
  perspectiveIn,
  // Viewport settings
  viewportSettings,
  viewportSettingsEager,
  viewportConfig,
  // Easing curves
  easings,
  baseTransition,
  springTransition,
} from './animations/scroll-animations'
