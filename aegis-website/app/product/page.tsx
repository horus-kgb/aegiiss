'use client'

import { SectionWrapper } from '@/components/section-wrapper'
import { FeatureCard } from '@/components/feature-card'
import {
  Shield,
  Brain,
  FileText,
  Search,
  Database,
  Mail,
  Wifi,
  Bot,
  Zap,
  Puzzle,
  Building2,
  AlertTriangle,
} from 'lucide-react'

const modules = [
  {
    icon: Shield,
    title: 'Forensics Suite',
    description: 'Complete digital forensics toolkit including Checkm8-aio for iOS device analysis, WhatsApp GDExtractor, Chainbreaker for iOS forensics, macOS Timeline analysis, and PyMobileDevice3 integration.',
    features: ['iOS Device Analysis', 'WhatsApp Extraction', 'macOS Timeline', 'Mobile Forensics'],
  },
  {
    icon: Brain,
    title: 'AI Security Copilot',
    description: 'Intelligent AI assistant that helps security analysts understand logs, alerts, and scan results. Get instant answers and recommendations.',
    features: ['Natural Language Queries', 'Context-Aware Responses', 'Security Guidance', 'Tool Recommendations'],
  },
  {
    icon: AlertTriangle,
    title: 'AI Anomaly Detection',
    description: 'Machine learning-powered anomaly detection using scikit-learn to identify suspicious patterns in security logs and network traffic.',
    features: ['ML-Based Detection', 'Pattern Recognition', 'Real-Time Analysis', 'Automated Alerts'],
  },
  {
    icon: FileText,
    title: 'AI Report Writer',
    description: 'Automated report generation with multiple formats including executive summaries, technical reports, and compliance documentation.',
    features: ['Multiple Formats', 'Executive Summaries', 'Technical Reports', 'Compliance Docs'],
  },
  {
    icon: Search,
    title: 'Threat Intelligence',
    description: 'Integrated threat intelligence feeds from VirusTotal, AbuseIPDB, OTX, and IP-API for comprehensive threat analysis and IOC lookup.',
    features: ['VirusTotal Integration', 'AbuseIPDB', 'OTX Feeds', 'IOC Lookup'],
  },
  {
    icon: Zap,
    title: 'Penetration Testing',
    description: 'Advanced penetration testing tools including Nmap for network scanning, Nuclei for vulnerability detection, and comprehensive security header analysis.',
    features: ['Network Scanning', 'Vulnerability Detection', 'TLS/SSL Analysis', 'Auth Testing'],
  },
  {
    icon: Database,
    title: 'SQL Injection Toolkit',
    description: 'Safe SQL injection testing environment with pattern detection, vulnerability analysis, and remediation recommendations.',
    features: ['Safe Testing Environment', 'Pattern Detection', 'Vulnerability Analysis', 'Remediation Guides'],
  },
  {
    icon: Mail,
    title: 'Phishing Campaign Engine',
    description: 'Comprehensive phishing simulation platform with email template management, landing page creation, and campaign tracking.',
    features: ['Email Templates', 'Landing Pages', 'Campaign Management', 'Event Tracking'],
  },
  {
    icon: Wifi,
    title: 'WiFi Assessment',
    description: 'WiFi network security assessment tools including network scanning, WPA handshake capture, wordlist testing, and channel analysis.',
    features: ['Network Scanning', 'Handshake Capture', 'Wordlist Testing', 'Channel Analysis'],
  },
  {
    icon: Bot,
    title: 'Guardian & Strike',
    description: 'Defensive (Guardian) and offensive (Strike) security agents for automated security operations, request analysis, and remediation.',
    features: ['Defensive Agent', 'Offensive Agent', 'Automated Response', 'Remediation'],
  },
  {
    icon: Puzzle,
    title: 'Plugin Ecosystem',
    description: 'Extensible plugin architecture allowing custom tool integration, sandboxed execution, and community-contributed modules.',
    features: ['Custom Tools', 'Sandboxed Execution', 'Plugin Management', 'Community Plugins'],
  },
  {
    icon: Building2,
    title: 'SaaS Organization Dashboard',
    description: 'Enterprise organization management with team collaboration, usage analytics, API key management, and billing integration.',
    features: ['Team Management', 'Usage Analytics', 'API Keys', 'Billing'],
  },
]

export default function ProductPage() {
  return (
    <SectionWrapper className="pt-32">
      <div className="text-center mb-16">
        <h1 className="text-5xl font-bold text-white mb-6">
          Complete <span className="text-primary">Security Platform</span>
        </h1>
        <p className="text-gray-400 text-xl max-w-3xl mx-auto">
          Aegis combines offensive and defensive security tools with AI-powered intelligence
          in a unified, enterprise-grade platform.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {modules.map((module, index) => (
          <div key={module.title} className="bg-gray-900/50 border border-primary/20 rounded-lg p-6 hover:border-primary/40 transition-all">
            <div className="p-3 bg-primary/10 rounded-lg w-fit mb-4">
              <module.icon className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-white font-semibold text-xl mb-3">{module.title}</h3>
            <p className="text-gray-400 mb-4">{module.description}</p>
            <ul className="space-y-2">
              {module.features.map((feature) => (
                <li key={feature} className="text-sm text-gray-500 flex items-center gap-2">
                  <span className="text-primary">•</span>
                  {feature}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mt-16 text-center">
        <p className="text-gray-400 mb-6">
          All modules work seamlessly together in a unified interface with real-time monitoring,
          automated workflows, and comprehensive audit logging.
        </p>
      </div>
    </SectionWrapper>
  )
}

