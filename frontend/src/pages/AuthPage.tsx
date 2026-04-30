import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { Fingerprint, ArrowRight } from 'lucide-react';
import { WebcamCapture } from '@/components/biometric/WebcamCapture';
import { PinInput } from '@/components/biometric/PinInput';
import { ScanRing } from '@/components/biometric/ScanRing';
import { ResultOverlay } from '@/components/biometric/ResultOverlay';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { authenticateUser } from '@/api/biometricApi';
import type { AuthResponse } from '@/types/api';

type Gate = 'face' | 'pin' | 'done';
type ResultT = 'success' | 'fail' | 'locked';

export function AuthPage() {
  const [gate, setGate] = useState<Gate>('face');
  const [username, setUsername] = useState('');
  const [faceImage, setFaceImage] = useState<string | null>(null);
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [scanStatus, setScanStatus] = useState<'idle' | 'scanning' | 'success' | 'fail'>('idle');
  const [result, setResult] = useState<{ type: ResultT; message: string; similarity?: number } | null>(null);

  function handleCapture(base64: string) {
    setFaceImage(base64);
    setScanStatus('success');
  }

  function proceedToPin() {
    if (!faceImage) {
      toast.error('Please capture a face image first');
      return;
    }
    if (!username.trim()) {
      toast.error('Please enter your username');
      return;
    }
    setScanStatus('idle');
    setGate('pin');
  }

  async function handleAuth() {
    if (!faceImage) return;
    if (pin.length !== 6) {
      toast.error('Please enter your 6-digit PIN');
      return;
    }
    setLoading(true);
    setScanStatus('scanning');
    try {
      const res: AuthResponse = await authenticateUser({
        username: username.trim(),
        pin,
        image_b64: faceImage,
      });

      if (res.authenticated) {
        setScanStatus('success');
        setResult({ type: 'success', message: res.message, similarity: res.similarity });
      } else {
        setScanStatus('fail');
        const type: ResultT = res.message.toLowerCase().includes('lock') ? 'locked' : 'fail';
        setResult({ type, message: res.message, similarity: res.similarity });
      }
      setGate('done');
    } catch (err) {
      setScanStatus('fail');
      const msg = (err as Error).message ?? 'Authentication failed';
      const type: ResultT = msg.toLowerCase().includes('lock') ? 'locked' : 'fail';
      setResult({ type, message: msg });
      setGate('done');
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setGate('face');
    setUsername('');
    setFaceImage(null);
    setPin('');
    setScanStatus('idle');
    setResult(null);
  }

  return (
    <div className="min-h-[calc(100vh-3.5rem)] flex flex-col max-w-4xl mx-auto px-6 py-10">
      {/* Header */}
      <div className="mb-8">
        <p className="text-xs font-mono tracking-widest text-accent uppercase mb-1">2-Factor Authentication</p>
        <h1 className="text-2xl font-bold">Biometric Login</h1>
        <p className="text-sm text-muted-foreground mt-1">Two-gate verification: Face Recognition → PIN</p>
      </div>

      {/* Gate indicators */}
      <div className="flex items-center gap-3 mb-8">
        {[
          { id: 'face' as const, label: 'Gate 1: Face Recognition' },
          { id: 'pin' as const, label: 'Gate 2: PIN Verification' },
        ].map((g, i) => {
          const done = (g.id === 'face' && (gate === 'pin' || gate === 'done')) || (g.id === 'pin' && gate === 'done');
          const active = gate === g.id;
          return (
            <div key={g.id} className="flex items-center gap-3">
              <div className={`
                flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-mono transition-all
                ${active ? 'border-accent text-accent bg-accent/10'
                  : done ? 'border-accent/40 text-accent/60 bg-accent/5'
                  : 'border-border text-muted-foreground'}
              `}>
                <div className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-accent animate-pulse' : done ? 'bg-accent/40' : 'bg-muted-foreground/40'}`} />
                {g.label}
              </div>
              {i === 0 && <ArrowRight size={14} className="text-border shrink-0" />}
            </div>
          );
        })}
      </div>

      {/* Main content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 flex-1">
        {/* Left: visual */}
        <div className="flex flex-col items-center justify-center">
          <div className="relative">
            <div
              className="absolute inset-0 rounded-full blur-3xl"
              style={{ background: 'radial-gradient(ellipse, rgba(34,197,212,0.06) 0%, transparent 70%)' }}
            />
            <ScanRing status={scanStatus} size={260} />
          </div>
          <div className="mt-6 text-center">
            <p className="text-xs text-muted-foreground font-mono">
              {gate === 'face' && 'Position face within frame and capture'}
              {gate === 'pin' && 'Enter your registered 6-digit PIN'}
              {gate === 'done' && 'Authentication complete'}
            </p>
          </div>
        </div>

        {/* Right: gate content */}
        <div>
          <AnimatePresence mode="wait">
            {gate === 'face' && (
              <motion.div
                key="face"
                className="glass-panel rounded-xl p-6 flex flex-col gap-5"
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -30 }}
                transition={{ duration: 0.25 }}
              >
                <div>
                  <h2 className="text-sm font-semibold tracking-wide flex items-center gap-2">
                    <Fingerprint size={16} className="text-accent" />
                    Gate 1: Face Recognition
                  </h2>
                  <p className="text-xs text-muted-foreground mt-1">Capture your face image for biometric verification</p>
                </div>
                <Separator className="bg-border" />

                <div>
                  <Label className="text-xs uppercase tracking-widest text-muted-foreground mb-2 block">Username</Label>
                  <Input
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Your registered username"
                    className="bg-input border-border focus:border-accent font-mono"
                  />
                </div>

                <WebcamCapture
                  onCapture={handleCapture}
                  capturedImages={faceImage ? [faceImage] : []}
                  maxCaptures={1}
                />

                {faceImage && (
                  <div className="text-xs text-accent font-mono flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
                    Face image captured — ready for Gate 2
                  </div>
                )}

                <Button
                  onClick={proceedToPin}
                  disabled={!faceImage || !username.trim()}
                  className="w-full bg-primary hover:bg-primary/90 primary-glow"
                >
                  Proceed to PIN Gate
                  <ArrowRight size={15} className="ml-2" />
                </Button>
              </motion.div>
            )}

            {gate === 'pin' && (
              <motion.div
                key="pin"
                className="glass-panel rounded-xl p-6 flex flex-col gap-5"
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -30 }}
                transition={{ duration: 0.25 }}
              >
                <div>
                  <h2 className="text-sm font-semibold tracking-wide">Gate 2: PIN Verification</h2>
                  <p className="text-xs text-muted-foreground mt-1">
                    Authenticating as <span className="text-accent font-mono">{username}</span>
                  </p>
                </div>
                <Separator className="bg-border" />

                <div className="py-4 flex justify-center">
                  <PinInput value={pin} onChange={setPin} disabled={loading} />
                </div>

                <div className="flex gap-3">
                  <Button
                    variant="ghost"
                    onClick={() => { setGate('face'); setScanStatus('idle'); setFaceImage(null); }}
                    className="flex-1 text-muted-foreground"
                  >
                    ← Back
                  </Button>
                  <Button
                    onClick={handleAuth}
                    disabled={pin.length !== 6 || loading}
                    className="flex-1 bg-accent hover:bg-accent/90 text-accent-foreground scan-glow font-semibold"
                  >
                    {loading ? 'Verifying…' : 'Authenticate'}
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Result overlay */}
      <AnimatePresence>
        {gate === 'done' && result && (
          <ResultOverlay
            type={result.type}
            message={result.message}
            similarity={result.similarity}
            onReset={reset}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
