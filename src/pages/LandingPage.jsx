import { HeroSection } from '../components/landing/HeroSection'
import { FeaturesSection } from '../components/landing/FeaturesSection'
import { PreviewSection } from '../components/landing/PreviewSection'
import { WorkflowSection } from '../components/landing/WorkflowSection'

export function LandingPage() {
  return (
    <>
      <HeroSection />
      <FeaturesSection />
      <PreviewSection />
      <WorkflowSection />
    </>
  )
}
