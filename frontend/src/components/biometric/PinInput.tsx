import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from '@/components/ui/input-otp';
import { Label } from '@/components/ui/label';

interface PinInputProps {
  value: string;
  onChange: (val: string) => void;
  label?: string;
  disabled?: boolean;
}

export function PinInput({
  value,
  onChange,
  label = 'Enter your 6-digit PIN',
  disabled = false,
}: PinInputProps) {
  return (
    <div className="flex flex-col items-center gap-3">
      <Label className="text-xs tracking-widest uppercase text-muted-foreground">
        {label}
      </Label>
      <InputOTP
        maxLength={6}
        value={value}
        onChange={onChange}
        disabled={disabled}
      >
        <InputOTPGroup className="gap-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <InputOTPSlot
              key={i}
              index={i}
              className="w-11 h-12 text-lg font-mono border-border bg-input text-foreground rounded-md data-[active=true]:border-accent data-[active=true]:ring-1 data-[active=true]:ring-accent/50"
            />
          ))}
        </InputOTPGroup>
      </InputOTP>
    </div>
  );
}
