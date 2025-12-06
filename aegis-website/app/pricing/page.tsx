import { SectionWrapper } from '@/components/section-wrapper'
import { Check } from 'lucide-react'
import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Pricing | Aegis Cyber Defense Platform',
  description: 'Flexible pricing plans for teams of all sizes.',
}

const plans = [
  {
    name: 'Starter',
    price: '$99',
    period: '/month',
    description: 'Perfect for small teams getting started',
    features: [
      'Up to 5 users',
      'Basic forensics tools',
      'AI Copilot (limited)',
      '10GB storage',
      'Email support',
      'Basic reporting',
    ],
    cta: 'Get Started',
    popular: false,
  },
  {
    name: 'Pro',
    price: '$299',
    period: '/month',
    description: 'For growing security teams',
    features: [
      'Up to 25 users',
      'All forensics tools',
      'Full AI Copilot access',
      'Anomaly Detection',
      '100GB storage',
      'Priority support',
      'Advanced reporting',
      'Workflow automation',
      'API access',
    ],
    cta: 'Start Free Trial',
    popular: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: '',
    description: 'For large organizations',
    features: [
      'Unlimited users',
      'All features included',
      'Dedicated AI models',
      'Unlimited storage',
      '24/7 phone support',
      'Custom integrations',
      'SLA guarantee',
      'On-premise deployment',
      'Custom training',
      'Dedicated account manager',
    ],
    cta: 'Contact Sales',
    popular: false,
  },
]

export default function PricingPage() {
  return (
    <SectionWrapper className="pt-32">
      <div className="text-center mb-16">
        <h1 className="text-5xl font-bold text-white mb-6">
          Simple, <span className="text-primary">Transparent Pricing</span>
        </h1>
        <p className="text-gray-400 text-xl max-w-3xl mx-auto">
          Choose the plan that fits your team. All plans include core security features.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className={`relative bg-gray-900/50 border rounded-lg p-8 ${
              plan.popular
                ? 'border-primary glow-border scale-105'
                : 'border-primary/20'
            }`}
          >
            {plan.popular && (
              <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                <span className="bg-primary text-black px-4 py-1 rounded-full text-sm font-semibold">
                  Most Popular
                </span>
              </div>
            )}
            
            <div className="mb-6">
              <h3 className="text-2xl font-bold text-white mb-2">{plan.name}</h3>
              <p className="text-gray-400 text-sm mb-4">{plan.description}</p>
              <div className="flex items-baseline">
                <span className="text-4xl font-bold text-white">{plan.price}</span>
                <span className="text-gray-400 ml-2">{plan.period}</span>
              </div>
            </div>

            <ul className="space-y-4 mb-8">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                  <span className="text-gray-300 text-sm">{feature}</span>
                </li>
              ))}
            </ul>

            <Link
              href="/contact"
              className={`block w-full text-center py-3 rounded-lg font-semibold transition-all ${
                plan.popular
                  ? 'bg-primary text-black hover:bg-primary/80'
                  : 'border-2 border-primary text-primary hover:bg-primary/10'
              }`}
            >
              {plan.cta}
            </Link>
          </div>
        ))}
      </div>

      <div className="mt-16 text-center">
        <p className="text-gray-400 mb-4">
          All plans include a 14-day free trial. No credit card required.
        </p>
        <Link href="/contact" className="text-primary hover:text-primary/80 transition-colors">
          Contact us for custom enterprise pricing →
        </Link>
      </div>
    </SectionWrapper>
  )
}

