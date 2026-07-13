import { useState, useRef, useEffect } from "react";
import { useParams, Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { 
  useGetGame, 
  useSubmitGuess, 
  getGetGameQueryKey, 
  getListGamesQueryKey, 
  getGetGameStatsQueryKey 
} from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUp, ArrowDown, Check, RotateCcw, AlertTriangle } from "lucide-react";

export default function PlayPage() {
  const { id } = useParams();
  const gameId = Number(id);
  const [guess, setGuess] = useState("");
  const queryClient = useQueryClient();
  
  const { data: game, isLoading, error } = useGetGame(gameId);
  const submitGuess = useSubmitGuess();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (game?.status === "in_progress" && !isLoading) {
      inputRef.current?.focus();
    }
  }, [game?.status, isLoading]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 space-y-4">
        <div className="w-16 h-16 border-8 border-primary border-t-transparent rounded-full animate-spin"></div>
        <div className="text-xl font-mono font-bold animate-pulse uppercase">Syncing to Vault...</div>
      </div>
    );
  }

  if (error || !game) {
    return (
      <div className="text-center py-24 space-y-4">
        <AlertTriangle className="w-20 h-20 text-destructive mx-auto" />
        <h2 className="text-3xl font-black uppercase text-destructive tracking-widest">Connection Lost</h2>
        <p className="font-mono text-muted-foreground">The requested vault sequence could not be found.</p>
        <Link href="/" className={cn(buttonVariants({ variant: "outline" }), "mt-4")}>
          Return to Hub
        </Link>
      </div>
    );
  }

  const isFinished = game.status !== "in_progress";
  const isWon = game.status === "won";
  const isLost = game.status === "lost";
  const attemptsLeft = game.maxAttempts - game.attemptsUsed;
  const isOutOfRange = guess && (parseInt(guess, 10) < game.min || parseInt(guess, 10) > game.max);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const value = parseInt(guess, 10);
    if (isNaN(value) || value < game.min || value > game.max) return;

    submitGuess.mutate(
      { id: gameId, data: { value } },
      {
        onSuccess: (result) => {
          queryClient.setQueryData(getGetGameQueryKey(gameId), result.game);
          queryClient.invalidateQueries({ queryKey: getListGamesQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetGameStatsQueryKey() });
          setGuess("");
          if (result.game.status === "in_progress") {
            setTimeout(() => inputRef.current?.focus(), 10);
          }
        }
      }
    );
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      {/* HUD Header */}
      <div className="flex sm:flex-row flex-col items-center justify-between gap-4 p-4 rounded-2xl bg-card border-4 shadow-sm">
         <div className="text-center sm:text-left">
           <h1 className="text-2xl font-black uppercase tracking-widest">
             Range: <span className="text-primary">{game.min} - {game.max}</span>
           </h1>
           <p className="font-mono font-bold text-muted-foreground">
             Attempts remaining: <span className={attemptsLeft <= 2 ? "text-destructive" : ""}>{attemptsLeft}</span> / {game.maxAttempts}
           </p>
         </div>
         <Badge 
           variant={isWon ? "success" : isLost ? "destructive" : "info"} 
           className="text-base px-6 py-2 uppercase tracking-widest"
           data-testid={`badge-status-${game.status}`}
         >
           {game.status.replace("_", " ")}
         </Badge>
      </div>

      {/* Main Terminal */}
      <Card className="overflow-hidden border-4 bg-background shadow-lg">
        <CardContent className="p-8 sm:p-12">
          <AnimatePresence mode="wait">
            {isFinished ? (
              <motion.div 
                key="finished"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center space-y-8"
              >
                <div className="space-y-4">
                  <h2 className={`text-6xl sm:text-7xl font-black tracking-tighter uppercase drop-shadow-md ${isWon ? "text-success" : "text-destructive"}`} data-testid="text-outcome">
                    {isWon ? "Cracked!" : "Locked Out"}
                  </h2>
                  <p className="text-xl font-mono font-bold text-muted-foreground uppercase tracking-widest">The target was</p>
                  <div className="text-[120px] leading-none font-black text-foreground drop-shadow-xl" data-testid="text-target">
                    {game.target}
                  </div>
                </div>
                <Link href="/" data-testid="link-play-again" className={cn(buttonVariants({ size: "lg", variant: isWon ? "default" : "destructive" }), "w-full sm:w-2/3 mx-auto text-xl h-16 gap-3 uppercase tracking-widest")}>
                  <RotateCcw className="w-6 h-6" /> Play Again
                </Link>
              </motion.div>
            ) : (
              <motion.div 
                key="playing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
              >
                <form onSubmit={handleSubmit} className="flex flex-col gap-6 max-w-sm mx-auto">
                  <div className="space-y-2">
                    <div className="relative">
                      <Input
                        ref={inputRef}
                        type="number"
                        min={game.min}
                        max={game.max}
                        value={guess}
                        onChange={(e) => setGuess(e.target.value)}
                        disabled={submitGuess.isPending}
                        data-testid="input-guess"
                        className={cn(
                          "text-center text-6xl h-32 font-black border-4 shadow-inner transition-colors rounded-2xl placeholder:text-muted/30",
                          isOutOfRange ? "border-destructive text-destructive focus-visible:border-destructive focus-visible:ring-destructive" : ""
                        )}
                        placeholder="?"
                      />
                    </div>
                    <div className="h-6 text-center">
                      {isOutOfRange && (
                        <span className="text-sm font-bold font-mono text-destructive uppercase tracking-widest animate-pulse">
                          Warning: Out of bounds
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <Button 
                    type="submit" 
                    size="lg" 
                    data-testid="button-submit-guess"
                    className="h-20 text-3xl uppercase tracking-widest rounded-2xl shadow-[0_6px_0_0_hsl(var(--primary)_/_0.3)] hover:translate-y-[2px] hover:shadow-[0_4px_0_0_hsl(var(--primary)_/_0.3)] active:translate-y-[6px] active:shadow-none"
                    disabled={submitGuess.isPending || !guess || !!isOutOfRange}
                  >
                    Enter
                  </Button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </CardContent>
      </Card>

      {/* Access Log */}
      {game.guesses.length > 0 && (
        <div className="space-y-6 pt-4">
          <h3 className="text-2xl font-black uppercase tracking-widest text-center text-muted-foreground flex items-center justify-center gap-4">
            <span className="h-1 flex-1 bg-border rounded-full"></span>
            Access Log
            <span className="h-1 flex-1 bg-border rounded-full"></span>
          </h3>
          <div className="space-y-3">
            <AnimatePresence>
              {[...game.guesses].reverse().map((g) => (
                <motion.div
                  key={g.id}
                  initial={{ opacity: 0, y: -20, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  data-testid={`card-guess-${g.id}`}
                  className={cn(
                    "flex items-center justify-between p-5 rounded-2xl border-4 bg-card shadow-sm transition-colors",
                    g.result === "higher" ? "border-info/30 hover:border-info" : 
                    g.result === "lower" ? "border-warning/30 hover:border-warning" : 
                    "border-success/50 bg-success/10"
                  )}
                >
                  <div className="flex items-center gap-6">
                    <span className="font-mono text-xl text-muted-foreground font-bold bg-muted px-3 py-1 rounded-lg">#{g.attemptNumber}</span>
                    <span className="text-4xl font-black tracking-tighter">{g.value}</span>
                  </div>
                  <div className="flex items-center gap-2 font-mono font-bold uppercase tracking-widest text-lg">
                    {g.result === "higher" && <span className="text-info flex items-center gap-2">Higher <ArrowUp className="w-8 h-8 stroke-[3]"/></span>}
                    {g.result === "lower" && <span className="text-warning flex items-center gap-2">Lower <ArrowDown className="w-8 h-8 stroke-[3]"/></span>}
                    {g.result === "correct" && <span className="text-success flex items-center gap-2">Correct <Check className="w-8 h-8 stroke-[3]"/></span>}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  );
}
