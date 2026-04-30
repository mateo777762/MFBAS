import { motion } from 'framer-motion';
import { CheckCircle, XCircle, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';

type ResultType = 'success' | 'fail' | 'locked';

interface ResultOverlayProps {
  type: ResultType;
  message: string;
  similarity?: number;
  onReset: () => void;
}

const CONFIG: Record<ResultType, { icon: typeof CheckCircle; color: string; bg: string; label: string }> = {
  success: { icon: CheckCircle, color: '#22C5D4', bg: 'rgba(34,197,212,0.08)', label: 'Authentication Successful' },
  fail: { icon: XCircle, color: '#E05050', bg: 'rgba(224,80,80,0.08)', label: 'Authentication Failed' },
  locked: { icon: Lock, color: '#F59E0B', bg: 'rgba(245,158,11,0.08)', label: 'Account Locked' },
};

export function ResultOverlay({ type, message, similarity, onReset }: ResultOverlayProps) {
  const { icon: Icon, color, bg, label } = CONFIG[type];

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: 'rgba(13,15,20,0.85)', backdropFilter: 'blur(8px)' }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="glass-panel rounded-xl p-10 flex flex-col items-center gap-6 max-w-sm w-full mx-4"
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.8, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 24 }}
      >
        {/* Icon */}
        <motion.div
          className="rounded-full p-5"
          style={{ background: bg }}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 260, damping: 20 }}
        >
          <Icon size={52} color={color} />
        </motion.div>

        {/* Title */}
        <div className="text-center">
          <p className="text-xs tracking-widest uppercase mb-2" style={{ color }}>
            {label}
          </p>
          <p className="text-sm text-muted-foreground max-w-xs text-center">{message}</p>
        </div>

        {/* Similarity */}
        {similarity !== undefined && (
          <div className="w-full bg-surface rounded-lg p-3 text-center">
            <p className="text-xs text-muted-foreground mb-1 tracking-widest uppercase">Face Similarity</p>
            <p className="font-mono text-2xl" style={{ color }}>
              {(similarity * 100).toFixed(1)}%
            </p>
          </div>
        )}

        {/* Action */}
        <Button
          onClick={onReset}
          className="w-full"
          variant={type === 'success' ? 'default' : 'outline'}
        >
          {type === 'success' ? 'Done' : 'Try Again'}
        </Button>
      </motion.div>
    </motion.div>
  );
}
