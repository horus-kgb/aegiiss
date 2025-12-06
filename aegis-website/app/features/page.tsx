'use client'

import { SectionWrapper } from '@/components/section-wrapper'
import { FeatureCard } from '@/components/feature-card'
import {
  Shield,
  Brain,
  Zap,
  Lock,
  Search,
  BarChart3,
  Users,
  FileText,
  AlertTriangle,
  Globe,
  Code,
  Settings,
  Database,
  Wifi,
} from 'lucide-react'

const featureCategories = [
  {
    category: 'AI & Intelligence',
    features: [
      {
        icon: Brain,
        title: 'AI Security Copilot',
        description: 'Natural language interface for security questions and guidance.',
      },
      {
        icon: AlertTriangle,
        title: 'Anomaly Detection',
        description: 'ML-powered detection of suspicious patterns and threats.',
      },
      {
        icon: FileText,
        title: 'AI Report Generation',
        description: 'Automated security reports with executive and technical formats.',
      },
    ],
  },
  {
    category: 'Forensics & Analysis',
    features: [
      {
        icon: Shield,
        title: 'Digital Forensics Suite',
        description: 'Complete toolkit for iOS, macOS, and mobile device forensics.',
      },
      {
        icon: Search,
        title: 'Threat Intelligence',
        description: 'Integrated feeds from VirusTotal, AbuseIPDB, and OTX.',
      },
      {
        icon: BarChart3,
        title: 'Analytics Dashboard',
        description: 'Real-time metrics, heatmaps, and compliance reporting.',
      },
    ],
  },
  {
    category: 'Security Testing',
    features: [
      {
        icon: Zap,
        title: 'Penetration Testing',
        description: 'Nmap, Nuclei, SQLMap, and custom exploit frameworks.',
      },
      {
        icon: Database,
        title: 'Vulnerability Scanning',
        description: 'SQL injection testing, header analysis, and TLS checks.',
      },
      {
        icon: Wifi,
        title: 'WiFi Assessment',
        description: 'Network scanning, handshake capture, and security analysis.',
      },
    ],
  },
  {
    category: 'Operations & Management',
    features: [
      {
        icon: Users,
        title: 'Team Collaboration',
        description: 'Multi-user projects, role-based access, and audit logging.',
      },
      {
        icon: Settings,
        title: 'Workflow Automation',
        description: 'YAML-based workflows with sequential and parallel execution.',
      },
      {
        icon: Code,
        title: 'Plugin Ecosystem',
        description: 'Extensible architecture with custom tool integration.',
      },
    ],
  },
]

export default function FeaturesPage() {
  return (
    <SectionWrapper className="pt-32">
      <div className="text-center mb-16">
        <h1 className="text-5xl font-bold text-white mb-6">
          Powerful <span className="text-primary">Security Features</span>
        </h1>
        <p className="text-gray-400 text-xl max-w-3xl mx-auto">
          Everything you need for comprehensive cybersecurity operations.
        </p>
      </div>

      {featureCategories.map((category, categoryIndex) => (
        <div key={category.category} className="mb-16">
          <h2 className="text-3xl font-bold text-white mb-8 text-center">{category.category}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {category.features.map((feature, index) => (
              <FeatureCard
                key={feature.title}
                icon={feature.icon}
                title={feature.title}
                description={feature.description}
                delay={(categoryIndex * 0.1) + (index * 0.1)}
              />
            ))}
          </div>
        </div>
      ))}
    </SectionWrapper>
  )
}

