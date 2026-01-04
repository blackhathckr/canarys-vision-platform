/**
 * Landing Page - Canarys Vision Platform
 * @description Main landing page for the Canarys Vision Platform
 */

import {
  LandingHeader,
  HeroSection,
  FeaturesGrid,
  SmartFeatures,
  RoleUseCases,
  TransformationBenefits,
  LandingFooter,
} from '@/components/landing'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <LandingHeader />

      <main>
        <HeroSection />
        <FeaturesGrid />
        <SmartFeatures />
        <RoleUseCases />
        <TransformationBenefits />
      </main>

      <LandingFooter />
    </div>
  )
}
