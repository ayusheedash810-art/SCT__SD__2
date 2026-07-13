import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Gamepad2, History, BarChart2 } from "lucide-react";

function NavLink({ href, icon: Icon, children, activeMatch }: { href: string; icon: any; children: React.ReactNode; activeMatch?: (path: string) => boolean }) {
  const [path] = useLocation();
  const active = activeMatch ? activeMatch(path) : path === href;

  return (
    <Link 
      href={href} 
      data-testid={`link-nav-${href.replace(/\//g, '') || 'home'}`}
      className={cn(
        "flex items-center gap-2 px-4 py-2 rounded-xl font-bold font-mono transition-all",
        active 
          ? "bg-primary text-primary-foreground shadow-[0_2px_0_0_hsl(var(--primary)_/_0.3)]" 
          : "hover:bg-accent/10 text-muted-foreground hover:text-foreground"
      )}
    >
      <Icon className="w-5 h-5" />
      <span className="hidden sm:inline">{children}</span>
    </Link>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-[100dvh] flex flex-col relative overflow-hidden">
      {/* Background arcade texture overlay */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] z-[-1]" style={{ backgroundImage: 'radial-gradient(circle at center, hsl(var(--foreground)) 1px, transparent 1px)', backgroundSize: '24px 24px' }}></div>
      
      <header className="sticky top-0 z-50 bg-background/90 backdrop-blur-lg border-b-4 border-border">
        <div className="container mx-auto px-4 h-20 flex items-center justify-between">
          <Link href="/" data-testid="link-logo" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
            <div className="bg-primary text-primary-foreground p-2 rounded-xl rotate-3 shadow-[0_4px_0_0_hsl(var(--primary)_/_0.3)]">
              <Gamepad2 className="w-8 h-8" />
            </div>
            <span className="text-2xl font-black tracking-tighter uppercase italic drop-shadow-sm">
              Guess<span className="text-primary">Vault</span>
            </span>
          </Link>

          <nav className="flex items-center gap-2">
            <NavLink 
              href="/" 
              icon={Gamepad2} 
              activeMatch={(p) => p === "/" || p.startsWith("/play/")}
            >
              Play
            </NavLink>
            <NavLink href="/history" icon={History}>History</NavLink>
            <NavLink href="/stats" icon={BarChart2}>Stats</NavLink>
          </nav>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-12">
        {children}
      </main>
    </div>
  );
}
