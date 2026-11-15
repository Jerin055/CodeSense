import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { shimmerVariants } from '@/lib/animations';

interface SkeletonProps {
  className?: string;
  variant?: 'default' | 'card' | 'text' | 'circle' | 'code';
  lines?: number;
  style?: React.CSSProperties;
}

export function Skeleton({ className, variant = 'default', style }: SkeletonProps) {
  const baseStyles = 'shimmer rounded-lg';
  
  const variantStyles = {
    default: 'h-4 w-full',
    card: 'h-32 w-full',
    text: 'h-4 w-3/4',
    circle: 'h-12 w-12 rounded-full',
    code: 'h-20 w-full font-mono',
  };

  return (
    <motion.div
      className={cn(baseStyles, variantStyles[variant], className)}
      style={style}
      variants={shimmerVariants}
      initial="initial"
      animate="animate"
    />
  );
}

export function SkeletonText({ lines = 3, className }: { lines?: number; className?: string }) {
  return (
    <div className={cn('space-y-2', className)}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          variant={i === lines - 1 ? 'text' : 'default'}
          className={cn(i === 0 && 'w-1/2')}
        />
      ))}
    </div>
  );
}

export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div className={cn('glass-card p-4 space-y-4', className)}>
      <div className="flex items-center gap-3">
        <Skeleton variant="circle" className="h-10 w-10" />
        <div className="flex-1 space-y-2">
          <Skeleton className="w-1/3 h-4" />
          <Skeleton className="w-1/4 h-3" />
        </div>
      </div>
      <SkeletonText lines={2} />
    </div>
  );
}

export function SkeletonCodeEditor({ className }: { className?: string }) {
  return (
    <div className={cn('glass-card overflow-hidden', className)}>
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-border/50 bg-muted/20">
        <div className="flex gap-1.5">
          <div className="w-3 h-3 rounded-full bg-red-500/20" />
          <div className="w-3 h-3 rounded-full bg-amber-500/20" />
          <div className="w-3 h-3 rounded-full bg-green-500/20" />
        </div>
        <Skeleton className="w-32 h-4 ml-4" />
      </div>
      {/* Code area */}
      <div className="p-4 space-y-2">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3">
            <span className="text-muted-foreground/30 text-sm w-6 text-right">{i + 1}</span>
            <Skeleton 
              className="h-4" 
              style={{ width: `${Math.random() * 40 + 40}%` }} 
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export function SkeletonFeedback({ className }: { className?: string }) {
  return (
    <div className={cn('space-y-3', className)}>
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="glass-card p-4 space-y-3">
          <div className="flex items-center gap-3">
            <Skeleton variant="circle" className="h-8 w-8" />
            <Skeleton className="w-24 h-5" />
          </div>
          <SkeletonText lines={2} />
        </div>
      ))}
    </div>
  );
}

export function SkeletonComplexity({ className }: { className?: string }) {
  return (
    <div className={cn('glass-card p-6 space-y-6', className)}>
      <div className="flex items-center justify-between">
        <Skeleton className="w-40 h-6" />
        <Skeleton variant="circle" className="h-16 w-16" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <SkeletonCard />
        <SkeletonCard />
      </div>
      <Skeleton className="h-48 w-full" />
    </div>
  );
}

export function SkeletonResults({ className }: { className?: string }) {
  return (
    <div className={cn('space-y-4', className)}>
      <div className="flex items-center justify-between">
        <Skeleton className="w-32 h-6" />
        <Skeleton className="w-20 h-8" />
      </div>
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="glass-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Skeleton variant="circle" className="h-5 w-5" />
              <Skeleton className="w-24 h-5" />
            </div>
            <Skeleton className="w-16 h-4" />
          </div>
          <Skeleton className="h-20 w-full" />
        </div>
      ))}
    </div>
  );
}