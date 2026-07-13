import { useListGames } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { formatDistanceToNow } from "date-fns";
import { ShieldAlert } from "lucide-react";

export default function HistoryPage() {
  const { data: games, isLoading } = useListGames();

  if (isLoading) {
    return (
      <div className="flex justify-center py-24">
        <div className="w-16 h-16 border-8 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!games?.length) {
    return (
      <div className="text-center py-24 space-y-4">
        <ShieldAlert className="w-20 h-20 text-muted-foreground mx-auto opacity-50" />
        <h2 className="text-3xl font-black uppercase text-muted-foreground tracking-widest">Archives Empty</h2>
        <p className="font-mono text-muted-foreground font-bold">No vault attempts recorded in the database.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="space-y-4 text-center sm:text-left">
         <h1 className="text-5xl font-black uppercase text-primary tracking-tight">Operations Archive</h1>
         <p className="font-mono text-muted-foreground text-lg font-bold">Review your past vault-cracking attempts.</p>
      </div>

      <div className="grid gap-4">
        {games.map((game, i) => (
          <motion.div 
            key={game.id} 
            initial={{ opacity: 0, y: 10 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ delay: i * 0.05 }}
          >
            <Card 
              className="border-2 hover:border-primary transition-all group overflow-hidden relative"
              data-testid={`card-game-${game.id}`}
            >
              {game.status === 'won' && <div className="absolute top-0 left-0 w-2 h-full bg-success"></div>}
              {game.status === 'lost' && <div className="absolute top-0 left-0 w-2 h-full bg-destructive"></div>}
              {game.status === 'in_progress' && <div className="absolute top-0 left-0 w-2 h-full bg-info"></div>}
              
              <CardContent className="p-6 sm:pl-10 flex flex-col sm:flex-row items-center justify-between gap-6">
                <div className="flex items-center gap-6 w-full sm:w-auto">
                  <div className="p-4 bg-secondary/10 rounded-2xl group-hover:scale-105 transition-transform">
                    <span className="font-black text-2xl text-secondary">#{game.id}</span>
                  </div>
                  <div className="space-y-1 text-center sm:text-left">
                    <div className="flex items-center justify-center sm:justify-start gap-3 flex-wrap">
                       <span className="font-black text-xl tracking-wide">RANGE: {game.min}-{game.max}</span>
                       <Badge 
                         variant={game.status === 'won' ? 'success' : game.status === 'lost' ? 'destructive' : 'info'}
                         className="uppercase tracking-widest text-[10px]"
                       >
                         {game.status.replace("_", " ")}
                       </Badge>
                    </div>
                    <div className="text-sm font-mono font-bold text-muted-foreground uppercase">
                      {formatDistanceToNow(new Date(game.createdAt), { addSuffix: true })}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-8 w-full sm:w-auto justify-center sm:justify-end bg-muted/50 sm:bg-transparent p-4 sm:p-0 rounded-xl">
                  <div className="text-center">
                    <div className="text-xs font-mono font-bold text-muted-foreground uppercase tracking-widest">Target</div>
                    <div className="font-black text-3xl">{game.target ?? '???'}</div>
                  </div>
                  <div className="w-px h-12 bg-border hidden sm:block"></div>
                  <div className="text-center">
                    <div className="text-xs font-mono font-bold text-muted-foreground uppercase tracking-widest">Attempts</div>
                    <div className="font-black text-3xl">
                      <span className={game.attemptsUsed >= game.maxAttempts && game.status !== 'won' ? "text-destructive" : ""}>
                        {game.attemptsUsed}
                      </span> 
                      <span className="text-muted-foreground">/{game.maxAttempts}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
