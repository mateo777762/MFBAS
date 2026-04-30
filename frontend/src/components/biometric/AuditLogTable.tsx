import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { AuditLog, AuditResult } from '@/types/api';

interface AuditLogTableProps {
  logs: AuditLog[];
}

const RESULT_BADGE: Record<AuditResult, { label: string; className: string }> = {
  SUCCESS: {
    label: 'SUCCESS',
    className: 'bg-accent/15 text-accent border-accent/30 hover:bg-accent/20',
  },
  FAIL_FACE: {
    label: 'FAIL · FACE',
    className: 'bg-destructive/15 text-destructive border-destructive/30 hover:bg-destructive/20',
  },
  FAIL_PIN: {
    label: 'FAIL · PIN',
    className: 'bg-destructive/15 text-destructive border-destructive/30 hover:bg-destructive/20',
  },
  FAIL_LOCKOUT: {
    label: 'LOCKED',
    className: 'bg-amber-500/15 text-amber-400 border-amber-500/30 hover:bg-amber-500/20',
  },
  FAIL_LIVENESS: {
    label: 'FAIL · LIVENESS',
    className: 'bg-destructive/15 text-destructive border-destructive/30 hover:bg-destructive/20',
  },
};

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  });
}

export function AuditLogTable({ logs }: AuditLogTableProps) {
  if (logs.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground text-sm">
        No recent activity
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-border overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="border-border hover:bg-transparent">
            <TableHead className="text-xs uppercase tracking-wider text-muted-foreground">Attempted At</TableHead>
            <TableHead className="text-xs uppercase tracking-wider text-muted-foreground">Result</TableHead>
            <TableHead className="text-xs uppercase tracking-wider text-muted-foreground">Similarity</TableHead>
            <TableHead className="text-xs uppercase tracking-wider text-muted-foreground">IP Address</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {logs.map((log, i) => {
            const badge = RESULT_BADGE[log.result];
            return (
              <TableRow key={i} className="border-border hover:bg-surface-elevated/50">
                <TableCell className="font-mono text-xs text-muted-foreground">
                  {formatDate(log.attempted_at)}
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className={`text-xs font-mono ${badge.className}`}>
                    {badge.label}
                  </Badge>
                </TableCell>
                <TableCell className="font-mono text-sm">
                  {log.similarity !== null
                    ? <span className={log.result === 'SUCCESS' ? 'text-accent' : 'text-muted-foreground'}>
                        {(log.similarity * 100).toFixed(1)}%
                      </span>
                    : <span className="text-muted-foreground/50">—</span>
                  }
                </TableCell>
                <TableCell className="font-mono text-xs text-muted-foreground">
                  {log.ip_address ?? '—'}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
