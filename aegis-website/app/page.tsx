'use client'

import { Hero } from '@/components/hero'
import { SectionWrapper } from '@/components/section-wrapper'
import { FeatureCard } from '@/components/feature-card'
import { Shield, Brain, Zap, Lock, Search, BarChart3 } from 'lucide-react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

export default function Home() {
  const features = [
    {
      icon: Brain,
      title: 'AI Security Copilot',
      description: 'Get instant answers about security logs, alerts, and scan results with AI-powered assistance.',
    },
    {
      icon: Shield,
      title: 'Forensics Suite',
      description: 'Comprehensive digital forensics tools including Checkm8, WhatsApp extraction, and macOS timeline analysis.',
    },
    {
      icon: Zap,
      title: 'Real-Time Monitoring',
      description: 'Live threat detection and automated response with real-time log streaming and analysis.',
    },
    {
      icon: Lock,
      title: 'Threat Intelligence',
      description: 'Integrated threat feeds from VirusTotal, AbuseIPDB, and OTX for comprehensive threat analysis.',
    },
    {
      icon: Search,
      title: 'Penetration Testing',
      description: 'Advanced pentesting tools including Nmap, Nuclei, SQLMap, and custom exploit frameworks.',
    },
    {
      icon: BarChart3,
      title: 'Analytics & Reporting',
      description: 'AI-powered report generation with executive summaries, technical reports, and compliance documentation.',
    },
  ]

  return (
    <>
      <Hero />
      
      <SectionWrapper className="bg-gray-900/50">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-white mb-4">Powerful Security Features</h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Everything you need for comprehensive cybersecurity operations in one unified platform.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <FeatureCard
              key={feature.title}
              icon={feature.icon}
              title={feature.title}
              description={feature.description}
              delay={index * 0.1}
            />
          ))}
        </div>

        <div className="text-center mt-12">
          <Link
            href="/features"
            className="inline-flex items-center gap-2 px-6 py-3 border-2 border-primary text-primary font-semibold rounded-lg hover:bg-primary/10 transition-all"
          >
            View All Features
            <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </SectionWrapper>

      <SectionWrapper className="bg-black">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold text-white mb-6">Ready to Get Started?</h2>
          <p className="text-gray-400 text-lg mb-8">
            Join leading security teams using Aegis to protect their infrastructure.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/contact"
              className="px-8 py-4 bg-primary text-black font-semibold rounded-lg hover:bg-primary/80 transition-all"
            >
              Request Demo
            </Link>
            <Link
              href="/pricing"
              className="px-8 py-4 border-2 border-primary text-primary font-semibold rounded-lg hover:bg-primary/10 transition-all"
            >
              View Pricing
            </Link>
          </div>
        </div>
      </SectionWrapper>
    </>
  )
}

