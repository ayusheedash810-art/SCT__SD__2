import { useLocation } from "wouter";
import { useCreateGame } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Target, Trophy, Flame } from "lucide-react";

const DIFFICULTIES = [
  { id: "easy", name: "Easy", min: 1, max: 50, attempts: 10, icon: Target, color: "text-info", bg: "bg-info" },
  { id: "normal", name: "Normal", min: 1, max: 100, attempts: 7, icon: Trophy, color: "text-warning", bg: "bg-warning" },
  { id: "hard", name: "Hard", min: 1, max: 1000, attempts: 10, icon: Flame, color: "text-destructive", bg: "bg-destructive" },
];

export default function SetupPage() {
  const [, setLocation] = useLocation();
  const createGame = useCreateGame();

  const handleStart = (diff: typeof DIFFICULTIES[0]) => {
    createGame.mutate(
      { data: { min: diff.min, max: diff.max, maxAttempts: diff.attempts } },
      {
        onSuccess: (game) => {
          setLocation(`/play/${game.id}`);
        }
      }
    );
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12">
      <motion.div 
        initial={{ opacity: 0, y: -20 }} 
        animate={{ opacity: 1, y: 0 }} 
        className="text-center space-y-4"
      >
        <h1 className="text-5xl md:text-7xl font-black tracking-tight uppercase text-foreground drop-shadow-md">
          Crack the <span className="text-primary">Vault</span>
        </h1>
        <p className="text-muted-foreground text-lg md:text-xl font-mono max-w-xl mx-auto">
          You have a limited number of tries to deduce the hidden number. Choose your difficulty to begin the breach.
        </p>
      </motion.div>

      <div className="grid md:grid-cols-3 gap-6">
        {DIFFICULTIES.map((diff, i) => {
          const Icon = diff.icon;
          return (
            <motion.div 
              key={diff.id} 
              initial={{ opacity: 0, y: 20 }} 
              animate={{ opacity: 1, y: 0 }} 
              transition={{ delay: i * 0.1 }}
            >
              <Card 
                className="group hover:border-primary border-4 transition-all cursor-pointer h-full relative overflow-hidden" 
                onClick={() => handleStart(diff)}
                data-testid={`card-difficulty-${diff.id}`}
              >
                {/* Decorative background glow */}
                <div className={`absolute -right-12 -top-12 w-32 h-32 blur-3xl opacity-20 group-hover:opacity-40 transition-opacity ${diff.bg}`} />
                
                <CardContent className="p-8 text-center space-y-6 flex flex-col items-center h-full justify-between relative z-10">
                  <div className="space-y-6 flex flex-col items-center">
                    <div className={`p-5 rounded-2xl bg-secondary/10 shadow-inner ${diff.color}`}>
                      <Icon className="w-12 h-12" />
                    </div>
                    <div className="space-y-1">
                      <h2 className="text-3xl font-black uppercase tracking-wider">{diff.name}</h2>
                      <div className="text-base font-mono text-muted-foreground font-bold">
                        <p data-testid={`text-range-${diff.id}`}>Range: {diff.min} - {diff.max}</p>
                        <p data-testid={`text-attempts-${diff.id}`}>Tries: {diff.attempts}</p>
                      </div>
                    </div>
                  </div>
                  <Button 
                    className="w-full text-lg h-14 uppercase tracking-widest mt-4 group-hover:bg-primary/90" 
                    disabled={createGame.isPending}
                    data-testid={`button-start-${diff.id}`}
                  >
                    Start Breach
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
