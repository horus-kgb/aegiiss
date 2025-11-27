/**
 * @fileoverview Logo component for AEGIS
 * 
 * Provides a reusable logo component that can display:
 * - Custom logo image (if provided)
 * - Fallback Shield icon with AEGIS text
 * 
 * To customize: Place your logo image at public/logo.svg or public/logo.png
 * and the component will automatically use it.
 * 
 * @module components/Logo
 */

import { Shield } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface LogoProps {
  /** Size variant: 'sm' (24px), 'md' (32px), 'lg' (48px), or 'xl' (64px) */
  size?: 'sm' | 'md' | 'lg' | 'xl';
  
  /** Whether to show the text label */
  showText?: boolean;
  
  /** Custom CSS classes */
  className?: string;
  
  /** Whether to show as icon only (no text) */
  iconOnly?: boolean;
}

const sizeMap = {
  sm: { icon: 'h-6 w-6', text: 'text-base' },
  md: { icon: 'h-8 w-8', text: 'text-lg' },
  lg: { icon: 'h-10 w-10', text: 'text-xl' },
  xl: { icon: 'h-16 w-16', text: 'text-3xl' },
};

/**
 * AEGIS Logo Component
 * 
 * Displays the AEGIS logo. Automatically uses a custom logo image if available
 * at public/logo.svg or public/logo.png, otherwise falls back to Shield icon.
 * 
 * @example
 * ```tsx
 * <Logo size="lg" showText />
 * <Logo size="md" iconOnly />
 * ```
 */
export function Logo({ 
  size = 'md', 
  showText = true, 
  className,
  iconOnly = false 
}: LogoProps) {
  const sizeClasses = sizeMap[size];
  
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <div className="relative flex items-center justify-center">
        <img
          src="/logo.png"
          alt="AEGIS Logo"
          className={cn(sizeClasses.icon, 'object-contain')}
        />
      </div>
    </div>
  );
}

/**
 * Compact logo variant for auth pages
 */
export function AuthLogo({ className }: { className?: string }) {
  return (
    <div className={cn('flex items-center justify-center', className)}>
      <div className="flex items-center gap-4">
        <img src="/logo.png" alt="AEGIS" className="h-24 w-24 object-contain" />
      </div>
    </div>
  );
}

