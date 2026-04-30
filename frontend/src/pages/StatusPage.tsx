import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { Search, BarChart3, List } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { AuditLogTable } from '@/components/biometric/AuditLogTable';
import { StatusBento } from '@/components/biometric/StatusBento';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { getStatus } from '@/api/biometricApi';
import type { AuditResult, StatusResponse } from '@/types/api';

const CHART_CONFIG = {
  count: { label: 'Count' },
  SUCCESS: { label: 'Success', color: '#22C5D4' },
  FAIL_FACE: { label: 'Fail · Face', color: '#E05050' },
  FAIL_PIN: { label: 'Fail · PIN', color: '#E05050' },
  FAIL_LOCKOUT: { label: 'Locked', color: '#F59E0B' },
  FAIL_LIVENESS: { label: 'Fail · Liveness', color: '#E05050' },
};

function buildChartData(logs: StatusResponse['recent_logs']) {
  const counts: Partial<Record<AuditResult, number>> = {};
  for (const log of logs) {
    counts[log.result] = (counts[log.result] ?? 0) + 1;
  }
  return (Object.entries(counts) as [AuditResult, number][]).map(([result, count]) => ({
    result,
    count,
    fill: CHART_CONFIG[result]?.color ?? '#7A8097',
  }));
}

export function StatusPage() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<StatusResponse | null>(null);

  async function handleSearch() {
    const name = query.trim();
    if (!name) return;
    setLoading(true);
    setStatus(null);
    try {
      const data = await getStatus(name);
      setStatus(data);
    } catch (err) {
      toast.error((err as Error).message ?? 'User not found');
    } finally {
      setLoading(false);
    }
  }

  const chartData = status ? buildChartData(status.recent_logs) : [];

  return (
    <div className="min-h-[calc(100vh-3.5rem)] max-w-5xl mx-auto px-6 py-10">
      {/* Header */}
      <div className="mb-8">
        <p className="text-xs font-mono tracking-widest text-accent uppercase mb-1">Security Dashboard</p>
        <h1 className="text-2xl font-bold">Account Status</h1>
        <p className="text-sm text-muted-foreground mt-1">View enrollment details, audit logs and authentication history</p>
      </div>

      {/* Search */}
      <div className="flex gap-3 mb-8">
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Enter username to look up…"
          className="bg-input border-border focus:border-accent font-mono"
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
        />
        <Button
          onClick={handleSearch}
          disabled={loading || !query.trim()}
          className="bg-primary hover:bg-primary/90 px-6 shrink-0 primary-glow"
        >
          <Search size={15} className="mr-2" />Search
        </Button>
      </div>

      {/* Loading skeleton */}
      {loading && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[0, 1, 2].map((i) => <Skeleton key={i} className="h-32 rounded-xl bg-surface" />)}
          </div>
          <Skeleton className="h-64 rounded-xl bg-surface" />
        </div>
      )}

      {/* Results */}
      <AnimatePresence>
        {status && !loading && (
          <motion.div
            className="space-y-6"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {/* Bento grid */}
            <StatusBento status={status} />

            <Separator className="bg-border" />

            {/* Tabs: Audit + Chart */}
            <Tabs defaultValue="log">
              <TabsList className="bg-surface border border-border gap-1">
                <TabsTrigger value="log" className="data-[state=active]:bg-accent/10 data-[state=active]:text-accent text-xs">
                  <List size={13} className="mr-1.5" />Audit Log
                </TabsTrigger>
                <TabsTrigger value="chart" className="data-[state=active]:bg-accent/10 data-[state=active]:text-accent text-xs">
                  <BarChart3 size={13} className="mr-1.5" />Result Chart
                </TabsTrigger>
              </TabsList>

              <TabsContent value="log" className="mt-4">
                <AuditLogTable logs={status.recent_logs} />
              </TabsContent>

              <TabsContent value="chart" className="mt-4">
                {chartData.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground text-sm">No activity to chart</div>
                ) : (
                  <div className="glass-panel rounded-xl p-6">
                    <p className="text-xs uppercase tracking-widest text-muted-foreground mb-4">Recent Auth Activity</p>
                    <ChartContainer config={CHART_CONFIG} className="w-full h-[260px]">
                      <BarChart data={chartData} margin={{ top: 4, right: 4, bottom: 4, left: -10 }}>
                        <CartesianGrid vertical={false} stroke="#2A2F45" />
                        <XAxis
                          dataKey="result"
                          tick={{ fill: '#7A8097', fontSize: 10 }}
                          tickLine={false}
                          axisLine={false}
                          tickFormatter={(v: string) => CHART_CONFIG[v as AuditResult]?.label ?? v}
                        />
                        <YAxis
                          tick={{ fill: '#7A8097', fontSize: 10 }}
                          tickLine={false}
                          axisLine={false}
                          allowDecimals={false}
                        />
                        <ChartTooltip
                          content={<ChartTooltipContent />}
                          cursor={{ fill: 'rgba(42,47,69,0.5)' }}
                        />
                        <Bar dataKey="count" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ChartContainer>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Empty state */}
      {!status && !loading && (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-16 h-16 rounded-full bg-surface flex items-center justify-center border border-border mb-4">
            <Search size={28} className="text-muted-foreground" />
          </div>
          <p className="text-sm text-muted-foreground">Search for a username to view their security status and audit trail</p>
        </div>
      )}
    </div>
  );
}
