import { useGetGameStats } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Activity, Trophy, Skull, Target, Zap, Clock } from "lucide-react";
import { motion } from "framer-motion";

export default function StatsPage() {
  const { data: stats, isLoading } = useGetGameStats();

  if (isLoading) {
    return (
      <div className="flex justify-center py-24">
        <div className="w-16 h-16 border-8 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="text-center py-24">
        <h2 className="text-3xl font-black uppercase text-destructive tracking-widest">Telemetry Error</h2>
      </div>
    );
  }

  const statCards = [
    { label: "Total Games", value: stats.totalGames, icon: Activity, color: "text-info", bg: "bg-info" },
    { label: "Win Rate", value: `${Math.round(stats.winRate)}%`, icon: Trophy, color: "text-success", bg: "bg-success" },
    { label: "Victories", value: stats.wins, icon: Target, color: "text-primary", bg: "bg-primary" },
    { label: "Defeats", value: stats.losses, icon: Skull, color: "text-destructive", bg: "bg-destructive" },
    { label: "Best Run", value: stats.bestAttempts ?? '-', suffix: 'tries', icon: Zap, color: "text-warning", bg: "bg-warning" },
    { label: "Avg to Win", value: stats.averageAttemptsToWin ? stats.averageAttemptsToWin.toFixed(1) : '-', suffix: 'tries', icon: Clock, color: "text-secondary", bg: "bg-secondary" },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-12">
      <div className="space-y-4 text-center">
         <h1 className="text-5xl font-black uppercase text-primary tracking-tight">Global Telemetry</h1>
         <p className="font-mono text-muted-foreground text-lg font-bold">Lifetime vault-cracking performance metrics.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
        {statCards.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <motion.div 
              key={stat.label} 
              initial={{ opacity: 0, scale: 0.9 }} 
              animate={{ opacity: 1, scale: 1 }} 
              transition={{ delay: i * 0.1 }}
            >
              <Card 
                className="h-full border-4 hover:-translate-y-2 transition-transform duration-300"
                data-testid={`card-stat-${stat.label.replace(/\s+/g, '-').toLowerCase()}`}
              >
                <CardContent className="p-6 sm:p-8 flex flex-col items-center text-center space-y-6">
                  <div className={`p-5 rounded-2xl bg-secondary/10 shadow-inner ${stat.color}`}>
                    <Icon className="w-10 h-10" />
                  </div>
                  <div className="space-y-2">
                    <div className="text-5xl sm:text-6xl font-black tracking-tighter drop-shadow-sm flex items-baseline justify-center gap-1">
                      {stat.value}
                      {stat.suffix && <span className="text-xl font-mono text-muted-foreground">{stat.suffix}</span>}
                    </div>
                    <div className="text-sm sm:text-base font-mono font-bold text-muted-foreground uppercase tracking-widest">{stat.label}</div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
