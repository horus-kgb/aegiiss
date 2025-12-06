import { SectionWrapper } from '@/components/section-wrapper'
import { Shield, Target, Users, Zap } from 'lucide-react'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'About | Aegis Cyber Defense Platform',
  description: 'Learn about Aegis mission, vision, and commitment to cybersecurity excellence.',
}

const values = [
  {
    icon: Shield,
    title: 'Security First',
    description: 'We prioritize security in everything we build, ensuring our platform meets the highest standards.',
  },
  {
    icon: Target,
    title: 'Innovation',
    description: 'Leveraging cutting-edge AI and automation to stay ahead of evolving threats.',
  },
  {
    icon: Users,
    title: 'User-Centric',
    description: 'Built by security professionals, for security professionals.',
  },
  {
    icon: Zap,
    title: 'Performance',
    description: 'Real-time processing and instant insights for rapid threat response.',
  },
]

export default function AboutPage() {
  return (
    <SectionWrapper className="pt-32">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-white mb-6">
            About <span className="text-primary">Aegis</span>
          </h1>
          <p className="text-gray-400 text-xl">
            Empowering security teams with AI-powered defense and forensics.
          </p>
        </div>

        <div className="space-y-12 mb-16">
          <section>
            <h2 className="text-3xl font-bold text-white mb-4">Our Mission</h2>
            <p className="text-gray-300 text-lg leading-relaxed">
              Aegis was born from the need for a unified platform that combines offensive and defensive
              security tools with AI-powered intelligence. We believe that security teams shouldn&apos;t have
              to juggle multiple tools and interfaces—everything should work together seamlessly.
            </p>
          </section>

          <section>
            <h2 className="text-3xl font-bold text-white mb-4">Our Vision</h2>
            <p className="text-gray-300 text-lg leading-relaxed">
              To become the leading cybersecurity operations platform, empowering teams to detect,
              analyze, and respond to threats faster and more effectively than ever before. We envision
              a future where AI and automation handle routine security tasks, allowing professionals to
              focus on strategic security initiatives.
            </p>
          </section>

          <section>
            <h2 className="text-3xl font-bold text-white mb-4">Our Philosophy</h2>
            <p className="text-gray-300 text-lg leading-relaxed mb-4">
              At Aegis, we follow these core principles:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {values.map((value) => (
                <div key={value.title} className="bg-gray-900/50 border border-primary/20 rounded-lg p-6">
                  <div className="p-3 bg-primary/10 rounded-lg w-fit mb-4">
                    <value.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-white font-semibold text-lg mb-2">{value.title}</h3>
                  <p className="text-gray-400 text-sm">{value.description}</p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-3xl font-bold text-white mb-4">Built for Security Professionals</h2>
            <p className="text-gray-300 text-lg leading-relaxed">
              Aegis is designed by security professionals who understand the challenges of modern
              cybersecurity operations. Every feature, every workflow, and every integration is built
              with the goal of making security teams more effective and efficient.
            </p>
          </section>
        </div>
      </div>
    </SectionWrapper>
  )
}

