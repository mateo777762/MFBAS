import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ScanRing } from '@/components/biometric/ScanRing';
import { Button } from '@/components/ui/button';
import { Shield, Zap, Lock, Cpu } from 'lucide-react';

const STATS = [
  { icon: Shield, value: '~97.4%', label: 'Accuracy', color: '#22C5D4' },
  { icon: Zap, value: '~160ms', label: 'Latency', color: '#224C98' },
  { icon: Lock, value: 'AES-256-GCM', label: 'Encryption', color: '#22C5D4' },
  { icon: Cpu, value: 'bcrypt-12', label: 'PIN Hashing', color: '#224C98' },
];

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.5 } }),
};

export function HomePage() {
  return (
    <div className="min-h-[calc(100vh-3.5rem)] flex flex-col">
      {/* Hero */}
      <section className="flex-1 flex items-center max-w-6xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 w-full items-center">
          {/* Left: Animated Scan HUD */}
          <motion.div
            className="flex justify-center items-center relative"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
          >
            {/* Glow backdrop */}
            <div
              className="absolute inset-0 rounded-full blur-3xl"
              style={{ background: 'radial-gradient(ellipse, rgba(34,197,212,0.08) 0%, transparent 70%)' }}
            />
            <ScanRing status="scanning" size={300} />

            {/* Floating data blips */}
            {[
              { label: 'FACENET', val: 'v2.5', x: -130, y: -60 },
              { label: 'MTCNN', val: 'align', x: 110, y: -60 },
              { label: 'EMBED', val: '512-dim', x: -130, y: 60 },
              { label: 'COSINE', val: '≥0.82', x: 110, y: 60 },
            ].map((blip, i) => (
              <motion.div
                key={i}
                className="absolute text-[10px] font-mono px-2 py-1 rounded border border-border/60 bg-surface/70"
                style={{ left: `calc(50% + ${blip.x}px)`, top: `calc(50% + ${blip.y}px)`, transform: 'translate(-50%,-50%)' }}
                initial={{ opacity: 0 }}
                animate={{ opacity: [0.4, 0.9, 0.4] }}
                transition={{ duration: 3, repeat: Infinity, delay: i * 0.7 }}
              >
                <span className="text-muted-foreground">{blip.label} </span>
                <span className="text-accent">{blip.val}</span>
              </motion.div>
            ))}
          </motion.div>

          {/* Right: Content */}
          <div className="flex flex-col gap-6">
            <motion.div custom={0} initial="hidden" animate="visible" variants={fadeUp}>
              <p className="text-xs font-mono tracking-[0.3em] text-accent mb-3 uppercase">
                Multi-Factor Biometric Auth System
              </p>
              <h1 className="text-4xl lg:text-5xl font-bold leading-tight text-foreground">
                Secure.<br />
                <span className="text-primary">Fast.</span><br />
                <span className="text-accent">Biometric.</span>
              </h1>
            </motion.div>

            <motion.p
              className="text-muted-foreground text-base leading-relaxed max-w-md"
              custom={1} initial="hidden" animate="visible" variants={fadeUp}
            >
              MFBAS combines FaceNet face recognition with 6-digit PIN verification
              for military-grade two-factor biometric authentication.
              Offline-first, AES-256 encrypted, Zambia DPA 2021 compliant.
            </motion.p>

            <motion.div className="flex gap-3 flex-wrap" custom={2} initial="hidden" animate="visible" variants={fadeUp}>
              <Button asChild className="bg-primary hover:bg-primary/90 text-primary-foreground px-6 primary-glow">
                <Link to="/enroll">Enroll Now</Link>
              </Button>
              <Button asChild variant="outline" className="border-accent/40 text-accent hover:bg-accent/10 px-6">
                <Link to="/authenticate">Try Auth</Link>
              </Button>
            </motion.div>

            <motion.p className="text-xs text-muted-foreground font-mono" custom={3} initial="hidden" animate="visible" variants={fadeUp}>
              Powered by FaceNet + MTCNN
            </motion.p>
          </div>
        </div>
      </section>

      {/* Stats strip */}
      <section className="border-t border-border bg-surface/50">
        <div className="max-w-6xl mx-auto px-6 py-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {STATS.map(({ icon: Icon, value, label, color }, i) => (
              <motion.div
                key={label}
                className="glass-panel rounded-xl p-4 flex items-center gap-4"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 + i * 0.1 }}
              >
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                  style={{ background: `${color}18`, border: `1px solid ${color}30` }}
                >
                  <Icon size={16} style={{ color }} />
                </div>
                <div>
                  <p className="font-mono text-sm font-semibold text-foreground">{value}</p>
                  <p className="text-[11px] text-muted-foreground uppercase tracking-wider">{label}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
