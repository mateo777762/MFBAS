import { Toaster } from '@/components/ui/sonner';
import { Navbar } from './Navbar';

interface PageShellProps {
  children: React.ReactNode;
}

export function PageShell({ children }: PageShellProps) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="pt-14">{children}</main>
      <Toaster
        position="bottom-right"
        theme="dark"
        toastOptions={{
          className: 'glass-panel border-border text-foreground text-sm',
        }}
      />
    </div>
  );
}
