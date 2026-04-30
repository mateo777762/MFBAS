import { Shield, Clock, AlertTriangle, CheckCircle, Lock } from 'lucide-react';
import type { StatusResponse } from '@/types/api';
import { useCountdown } from '@/hooks/useCountdown';

interface StatusBentoProps {
  status: StatusResponse;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

function LockoutTimer({ until }: { until: string }) {
  const remaining = useCountdown(until);
  return (
    <span className="font-mono text-amber-400 text-xl">
      {remaining}
    </span>
  );
}

export function StatusBento({ status }: StatusBentoProps) {
  const isLocked = status.locked_out && status.lockout_until;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {/* User Info */}
      <div className="glass-panel rounded-xl p-5 flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <Shield size={16} className="text-primary" />
          <span className="text-xs uppercase tracking-widest text-muted-foreground">Account</span>
        </div>
        <div>
          <p className="text-xl font-semibold truncate">{status.username}</p>
          <p className="text-xs text-muted-foreground mt-1">
            Enrolled: <span className="font-mono">{formatDate(status.enrolled_at)}</span>
          </p>
          {status.last_auth_at && (
            <p className="text-xs text-muted-foreground mt-0.5">
              Last auth: <span className="font-mono">{formatDate(status.last_auth_at)}</span>
            </p>
          )}
        </div>
        <div className="flex items-center gap-2 mt-auto">
          <CheckCircle size={14} className="text-accent" />
          <span className="text-xs text-accent">Active</span>
        </div>
      </div>

      {/* Fail Count */}
      <div className="glass-panel rounded-xl p-5 flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <AlertTriangle size={16} className="text-destructive" />
          <span className="text-xs uppercase tracking-widest text-muted-foreground">Failed Attempts</span>
        </div>
        <div>
          <p className="text-4xl font-bold font-mono" style={{ color: status.fail_count > 0 ? '#E05050' : '#22C5D4' }}>
            {status.fail_count}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            {status.fail_count === 0
              ? 'No recent failures'
              : status.fail_count >= 3
              ? 'Lockout triggered'
              : `${3 - status.fail_count} attempts before lockout`}
          </p>
        </div>
        <div className="mt-auto h-1 rounded-full bg-border overflow-hidden">
          <div
            className="h-full rounded-full transition-all"
            style={{
              width: `${Math.min((status.fail_count / 3) * 100, 100)}%`,
              background: status.fail_count >= 3 ? '#E05050' : '#F59E0B',
            }}
          />
        </div>
      </div>

      {/* Lockout Status */}
      <div className="glass-panel rounded-xl p-5 flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <Lock size={16} className={isLocked ? 'text-amber-400' : 'text-accent'} />
          <span className="text-xs uppercase tracking-widest text-muted-foreground">Lockout Status</span>
        </div>
        <div>
          {isLocked ? (
            <>
              <p className="text-xs text-amber-400 uppercase tracking-widest mb-2">Locked</p>
              <p className="text-xs text-muted-foreground mb-1">Unlocks in</p>
              <LockoutTimer until={status.lockout_until!} />
              <p className="text-xs text-muted-foreground mt-1 font-mono">
                Until {formatDate(status.lockout_until!)}
              </p>
            </>
          ) : (
            <>
              <p className="text-xs text-accent uppercase tracking-widest mb-2">Clear</p>
              <div className="flex items-center gap-2">
                <Clock size={14} className="text-muted-foreground" />
                <span className="text-xs text-muted-foreground">No active lockout</span>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
