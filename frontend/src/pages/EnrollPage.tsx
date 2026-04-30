import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { Check, ChevronRight, ChevronLeft, UserPlus } from 'lucide-react';
import { WebcamCapture } from '@/components/biometric/WebcamCapture';
import { PinInput } from '@/components/biometric/PinInput';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { enrollUser } from '@/api/biometricApi';

const STEPS = [
  { id: 1, label: 'Username' },
  { id: 2, label: 'Face Images' },
  { id: 3, label: 'Set PIN' },
  { id: 4, label: 'Confirm' },
];

export function EnrollPage() {
  const [step, setStep] = useState(1);
  const [username, setUsername] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [enrolled, setEnrolled] = useState(false);

  function handleCapture(base64: string) {
    setImages((prev) => [...prev, base64]);
  }

  function removeImage(i: number) {
    setImages((prev) => prev.filter((_, idx) => idx !== i));
  }

  function canNext() {
    if (step === 1) return username.trim().length >= 2;
    if (step === 2) return images.length >= 1;
    if (step === 3) return pin.length === 6;
    return true;
  }

  async function handleSubmit() {
    setLoading(true);
    try {
      await enrollUser({ username: username.trim(), pin, images_b64: images });
      setEnrolled(true);
      toast.success(`User "${username}" enrolled successfully!`);
    } catch (err) {
      toast.error((err as Error).message ?? 'Enrollment failed');
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setStep(1);
    setUsername('');
    setImages([]);
    setPin('');
    setEnrolled(false);
  }

  if (enrolled) {
    return (
      <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center px-6">
        <motion.div
          className="glass-panel rounded-2xl p-10 max-w-sm w-full flex flex-col items-center gap-6 text-center"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 24 }}
        >
          <div className="w-20 h-20 rounded-full bg-accent/10 border border-accent/30 flex items-center justify-center scan-glow">
            <Check size={40} className="text-accent" />
          </div>
          <div>
            <p className="text-xs tracking-widest uppercase text-accent mb-2">Enrollment Complete</p>
            <h2 className="text-xl font-bold mb-1">{username}</h2>
            <p className="text-sm text-muted-foreground">
              {images.length} face image{images.length > 1 ? 's' : ''} enrolled with AES-256 encrypted biometric template
            </p>
          </div>
          <Button onClick={reset} className="w-full" variant="outline">
            <UserPlus size={14} className="mr-2" />Enroll Another User
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-3.5rem)] max-w-5xl mx-auto px-6 py-10">
      {/* Header */}
      <div className="mb-8">
        <p className="text-xs font-mono tracking-widest text-accent uppercase mb-1">Biometric Enrollment</p>
        <h1 className="text-2xl font-bold">Register New User</h1>
        <p className="text-sm text-muted-foreground mt-1">Complete 4 steps to enroll face + PIN credentials</p>
      </div>

      {/* Stepper */}
      <div className="flex items-center gap-2 mb-10">
        {STEPS.map((s, i) => (
          <div key={s.id} className="flex items-center gap-2">
            <div className={`
              w-7 h-7 rounded-full flex items-center justify-center text-xs font-mono border transition-all
              ${step > s.id ? 'bg-accent border-accent text-accent-foreground'
                : step === s.id ? 'border-accent text-accent bg-accent/10'
                : 'border-border text-muted-foreground'}
            `}>
              {step > s.id ? <Check size={12} /> : s.id}
            </div>
            <span className={`text-xs hidden sm:block ${step === s.id ? 'text-foreground' : 'text-muted-foreground'}`}>
              {s.label}
            </span>
            {i < STEPS.length - 1 && <div className="w-8 h-px bg-border mx-1" />}
          </div>
        ))}
      </div>

      {/* Step content */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Left panel */}
        <div className="lg:col-span-3">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
            >
              {step === 1 && (
                <div className="glass-panel rounded-xl p-6 flex flex-col gap-4">
                  <h2 className="text-sm font-semibold tracking-wide">Enter Username</h2>
                  <Separator className="bg-border" />
                  <div>
                    <Label className="text-xs uppercase tracking-widest text-muted-foreground mb-2 block">
                      Username
                    </Label>
                    <Input
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="e.g. alice_smith"
                      className="bg-input border-border focus:border-accent font-mono"
                      maxLength={64}
                      autoFocus
                    />
                    <p className="text-xs text-muted-foreground mt-2">
                      Must be unique. Max 64 characters.
                    </p>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="glass-panel rounded-xl p-6 flex flex-col gap-4">
                  <div>
                    <h2 className="text-sm font-semibold tracking-wide">Capture Face Images</h2>
                    <p className="text-xs text-muted-foreground mt-1">
                      Capture 1–5 images of your face. More images improve accuracy.
                    </p>
                  </div>
                  <Separator className="bg-border" />
                  <WebcamCapture
                    onCapture={handleCapture}
                    capturedImages={images}
                    maxCaptures={5}
                  />
                </div>
              )}

              {step === 3 && (
                <div className="glass-panel rounded-xl p-6 flex flex-col gap-6">
                  <div>
                    <h2 className="text-sm font-semibold tracking-wide">Set Your 6-Digit PIN</h2>
                    <p className="text-xs text-muted-foreground mt-1">
                      This PIN will be hashed with bcrypt (cost=12) and used as your second authentication factor.
                    </p>
                  </div>
                  <Separator className="bg-border" />
                  <div className="flex justify-center py-4">
                    <PinInput value={pin} onChange={setPin} label="Create a 6-digit PIN" />
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="glass-panel rounded-xl p-6 flex flex-col gap-4">
                  <h2 className="text-sm font-semibold tracking-wide">Confirm Enrollment</h2>
                  <Separator className="bg-border" />
                  <div className="space-y-3">
                    <Row label="Username" value={username} mono />
                    <Row label="Face Images" value={`${images.length} captured`} />
                    <Row label="PIN" value="••••••" mono />
                    <Row label="Encryption" value="AES-256-GCM" mono />
                    <Row label="PIN Hash" value="bcrypt-12" mono />
                  </div>
                  <div className="mt-2 p-3 rounded-lg bg-accent/5 border border-accent/20">
                    <p className="text-xs text-muted-foreground">
                      Face embeddings will be averaged and encrypted before storage. Your raw face images are never persisted.
                    </p>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Right: Captured images (visible on step 2+) */}
        <div className="lg:col-span-2">
          {step >= 2 && images.length > 0 && (
            <motion.div
              className="glass-panel rounded-xl p-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <p className="text-xs uppercase tracking-widest text-muted-foreground mb-3">
                Captured ({images.length}/5)
              </p>
              <div className="grid grid-cols-3 gap-2">
                {images.map((img, i) => (
                  <div key={i} className="relative group rounded-md overflow-hidden border border-border aspect-square">
                    <img src={`data:image/jpeg;base64,${img}`} alt={`Face ${i + 1}`} className="w-full h-full object-cover" />
                    <button
                      onClick={() => removeImage(i)}
                      className="absolute inset-0 bg-black/60 hidden group-hover:flex items-center justify-center text-white text-xs"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <div className="flex justify-between items-center mt-8 pt-6 border-t border-border">
        <Button
          variant="ghost"
          onClick={() => setStep((s) => s - 1)}
          disabled={step === 1}
          className="text-muted-foreground"
        >
          <ChevronLeft size={16} className="mr-1" />Back
        </Button>
        {step < 4 ? (
          <Button
            onClick={() => setStep((s) => s + 1)}
            disabled={!canNext()}
            className="bg-primary hover:bg-primary/90 primary-glow"
          >
            Next<ChevronRight size={16} className="ml-1" />
          </Button>
        ) : (
          <Button
            onClick={handleSubmit}
            disabled={loading}
            className="bg-accent hover:bg-accent/90 text-accent-foreground scan-glow font-semibold"
          >
            {loading ? 'Enrolling…' : 'Enroll Now'}
          </Button>
        )}
      </div>
    </div>
  );
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex justify-between items-center py-2 border-b border-border/50 last:border-0">
      <span className="text-xs text-muted-foreground uppercase tracking-wider">{label}</span>
      <span className={`text-sm ${mono ? 'font-mono text-accent' : 'text-foreground'}`}>{value}</span>
    </div>
  );
}
