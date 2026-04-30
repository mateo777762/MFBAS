import { useRef, useCallback, useState } from 'react';
import Webcam from 'react-webcam';
import { Camera, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';

interface WebcamCaptureProps {
  onCapture: (base64: string) => void;
  capturedImages?: string[];
  maxCaptures?: number;
}

export function WebcamCapture({
  onCapture,
  capturedImages = [],
  maxCaptures = 5,
}: WebcamCaptureProps) {
  const webcamRef = useRef<Webcam>(null);
  const [flash, setFlash] = useState(false);
  const [camError, setCamError] = useState(false);

  const capture = useCallback(() => {
    const screenshot = webcamRef.current?.getScreenshot();
    if (!screenshot) return;
    // Strip data URI prefix → raw base64
    const base64 = screenshot.split(',')[1] ?? '';
    setFlash(true);
    setTimeout(() => setFlash(false), 200);
    onCapture(base64);
  }, [onCapture]);

  const canCapture = capturedImages.length < maxCaptures;

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Camera frame */}
      <div className="relative rounded-lg overflow-hidden border border-border scan-glow" style={{ width: 360, height: 270 }}>
        {camError ? (
          <div className="w-full h-full flex flex-col items-center justify-center bg-surface text-muted-foreground gap-3">
            <Camera size={40} className="text-border" />
            <p className="text-sm">Camera unavailable</p>
            <Button size="sm" variant="outline" onClick={() => setCamError(false)}>
              <RefreshCw size={14} className="mr-2" />Retry
            </Button>
          </div>
        ) : (
          <Webcam
            ref={webcamRef}
            screenshotFormat="image/jpeg"
            screenshotQuality={0.92}
            videoConstraints={{ width: 720, height: 540, facingMode: 'user' }}
            className="w-full h-full object-cover"
            onUserMediaError={() => setCamError(true)}
          />
        )}

        {/* Scan overlay lines */}
        <div className="absolute inset-0 pointer-events-none">
          {/* Corner brackets */}
          {[
            'top-2 left-2 border-t-2 border-l-2',
            'top-2 right-2 border-t-2 border-r-2',
            'bottom-2 left-2 border-b-2 border-l-2',
            'bottom-2 right-2 border-b-2 border-r-2',
          ].map((cls, i) => (
            <div
              key={i}
              className={`absolute w-6 h-6 border-accent ${cls}`}
            />
          ))}
          {/* Face guide ellipse */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div
              className="rounded-full border border-accent/30"
              style={{ width: 160, height: 190 }}
            />
          </div>
        </div>

        {/* Flash */}
        <AnimatePresence>
          {flash && (
            <motion.div
              className="absolute inset-0 bg-white"
              initial={{ opacity: 0.6 }}
              animate={{ opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            />
          )}
        </AnimatePresence>
      </div>

      {/* Capture button */}
      <Button
        onClick={capture}
        disabled={!canCapture}
        className="w-full max-w-xs bg-accent text-accent-foreground hover:bg-accent/90 font-semibold tracking-wide"
      >
        <Camera size={16} className="mr-2" />
        {canCapture
          ? `Capture Image (${capturedImages.length}/${maxCaptures})`
          : 'Max Images Captured'}
      </Button>

      {/* Thumbnails */}
      {capturedImages.length > 0 && (
        <div className="flex gap-2 flex-wrap justify-center">
          {capturedImages.map((img, i) => (
            <div
              key={i}
              className="w-14 h-14 rounded border border-border overflow-hidden"
            >
              <img
                src={`data:image/jpeg;base64,${img}`}
                alt={`Capture ${i + 1}`}
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
