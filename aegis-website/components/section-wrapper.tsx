import { ReactNode } from 'react'

interface SectionWrapperProps {
  children: ReactNode
  className?: string
}

export function SectionWrapper({ children, className = '' }: SectionWrapperProps) {
  return (
    <section className={`py-20 ${className}`}>
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {children}
      </div>
    </section>
  )
}

