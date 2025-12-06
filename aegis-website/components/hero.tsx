'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { ArrowRight, Shield, Zap, Brain } from 'lucide-react'

export function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
      {/* Animated Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-black via-gray-900 to-black">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(0,163,255,0.1),transparent_50%)]" />
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-4xl mx-auto">
          {/* Main Heading */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-5xl md:text-7xl font-bold mb-6"
          >
            <span className="text-white">Aegis — </span>
            <span className="text-primary glow-text">AI-Powered Cyber Defense</span>
            <br />
            <span className="text-white">& Forensics Platform</span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-xl md:text-2xl text-gray-300 mb-12 max-w-2xl mx-auto"
          >
            Enterprise-grade cybersecurity platform combining offensive and defensive security tools
            with AI-powered threat detection and automated forensics.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16"
          >
            <Link
              href="/product"
              className="px-8 py-4 bg-primary text-black font-semibold rounded-lg hover:bg-primary/80 transition-all hover:scale-105 flex items-center gap-2 glow-border"
            >
              Explore Platform
              <ArrowRight className="h-5 w-5" />
            </Link>
            <Link
              href="/contact"
              className="px-8 py-4 border-2 border-primary text-primary font-semibold rounded-lg hover:bg-primary/10 transition-all hover:scale-105"
            >
              Request Demo
            </Link>
          </motion.div>

          {/* Feature Icons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-20"
          >
            <div className="flex flex-col items-center space-y-4">
              <div className="p-4 bg-primary/10 rounded-lg border border-primary/20">
                <Shield className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-white font-semibold">Enterprise Security</h3>
              <p className="text-gray-400 text-sm">Advanced threat protection</p>
            </div>
            <div className="flex flex-col items-center space-y-4">
              <div className="p-4 bg-primary/10 rounded-lg border border-primary/20">
                <Brain className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-white font-semibold">AI-Powered</h3>
              <p className="text-gray-400 text-sm">Intelligent threat detection</p>
            </div>
            <div className="flex flex-col items-center space-y-4">
              <div className="p-4 bg-primary/10 rounded-lg border border-primary/20">
                <Zap className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-white font-semibold">Real-Time</h3>
              <p className="text-gray-400 text-sm">Instant security insights</p>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1 }}
        className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
      >
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="w-6 h-10 border-2 border-primary rounded-full flex justify-center"
        >
          <motion.div
            animate={{ y: [0, 12, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="w-1 h-3 bg-primary rounded-full mt-2"
          />
        </motion.div>
      </motion.div>
    </section>
  )
}

