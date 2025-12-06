'use client'

import { Check, X } from 'lucide-react'

interface PricingFeature {
  name: string
  starter: boolean | string
  pro: boolean | string
  enterprise: boolean | string
}

interface PricingTableProps {
  features: PricingFeature[]
}

export function PricingTable({ features }: PricingTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b border-primary/20">
            <th className="text-left py-4 px-6 text-white font-semibold">Feature</th>
            <th className="text-center py-4 px-6 text-white font-semibold">Starter</th>
            <th className="text-center py-4 px-6 text-white font-semibold">Pro</th>
            <th className="text-center py-4 px-6 text-white font-semibold">Enterprise</th>
          </tr>
        </thead>
        <tbody>
          {features.map((feature, index) => (
            <tr
              key={feature.name}
              className={`border-b border-primary/10 ${
                index % 2 === 0 ? 'bg-gray-900/30' : ''
              }`}
            >
              <td className="py-4 px-6 text-gray-300">{feature.name}</td>
              <td className="py-4 px-6 text-center">
                {feature.starter === true ? (
                  <Check className="h-5 w-5 text-primary mx-auto" />
                ) : feature.starter === false ? (
                  <X className="h-5 w-5 text-gray-600 mx-auto" />
                ) : (
                  <span className="text-gray-400">{feature.starter}</span>
                )}
              </td>
              <td className="py-4 px-6 text-center">
                {feature.pro === true ? (
                  <Check className="h-5 w-5 text-primary mx-auto" />
                ) : feature.pro === false ? (
                  <X className="h-5 w-5 text-gray-600 mx-auto" />
                ) : (
                  <span className="text-gray-400">{feature.pro}</span>
                )}
              </td>
              <td className="py-4 px-6 text-center">
                {feature.enterprise === true ? (
                  <Check className="h-5 w-5 text-primary mx-auto" />
                ) : feature.enterprise === false ? (
                  <X className="h-5 w-5 text-gray-600 mx-auto" />
                ) : (
                  <span className="text-gray-400">{feature.enterprise}</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

