import { SectionWrapper } from '@/components/section-wrapper'
import { FileText, Book, Code, Settings } from 'lucide-react'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Documentation | Aegis Cyber Defense Platform',
  description: 'Aegis platform documentation and guides.',
}

export default function DocsPage() {
  return (
    <SectionWrapper className="pt-32">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-white mb-6">
            Documentation <span className="text-primary">Coming Soon</span>
          </h1>
          <p className="text-gray-400 text-xl">
            Comprehensive guides and API documentation are on the way.
          </p>
        </div>

        <div className="bg-gray-900/50 border border-primary/20 rounded-lg p-12 text-center">
          <FileText className="h-16 w-16 text-primary mx-auto mb-6 opacity-50" />
          <h2 className="text-2xl font-bold text-white mb-4">Documentation in Development</h2>
          <p className="text-gray-400 mb-8 max-w-2xl mx-auto">
            We&apos;re working on comprehensive documentation covering installation, configuration,
            API reference, and best practices. Check back soon!
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
            <div className="bg-black/50 border border-primary/10 rounded-lg p-6">
              <Book className="h-8 w-8 text-primary mx-auto mb-4" />
              <h3 className="text-white font-semibold mb-2">User Guides</h3>
              <p className="text-gray-400 text-sm">Step-by-step tutorials</p>
            </div>
            <div className="bg-black/50 border border-primary/10 rounded-lg p-6">
              <Code className="h-8 w-8 text-primary mx-auto mb-4" />
              <h3 className="text-white font-semibold mb-2">API Reference</h3>
              <p className="text-gray-400 text-sm">Complete API documentation</p>
            </div>
            <div className="bg-black/50 border border-primary/10 rounded-lg p-6">
              <Settings className="h-8 w-8 text-primary mx-auto mb-4" />
              <h3 className="text-white font-semibold mb-2">Configuration</h3>
              <p className="text-gray-400 text-sm">Setup and configuration guides</p>
            </div>
          </div>
        </div>
      </div>
    </SectionWrapper>
  )
}

