import { Router, type IRouter } from "express";
import { desc, eq, sql } from "drizzle-orm";
import { db, gamesTable, guessesTable } from "@workspace/db";
import {
  CreateGameBody,
  GetGameParams,
  ListGamesResponse,
  GetGameResponse,
  CreateGameResponse,
  GetGameStatsResponse,
  SubmitGuessParams,
  SubmitGuessBody,
  SubmitGuessResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

const MAX_RANGE = 1_000_000;
const MAX_ATTEMPTS_CAP = 100;
const RECENT_GAMES_LIMIT = 50;

type GameRow = typeof gamesTable.$inferSelect;
type GuessRow = typeof guessesTable.$inferSelect;

function serializeGame(game: GameRow, guesses: GuessRow[]) {
  return {
    id: game.id,
    min: game.min,
    max: game.max,
    maxAttempts: game.maxAttempts,
    attemptsUsed: game.attemptsUsed,
    status: game.status as "in_progress" | "won" | "lost",
    target: game.status === "in_progress" ? null : game.target,
    createdAt: game.createdAt,
    finishedAt: game.finishedAt,
    guesses: guesses.map((g) => ({
      id: g.id,
      gameId: g.gameId,
      value: g.value,
      result: g.result as "higher" | "lower" | "correct",
      attemptNumber: g.attemptNumber,
      createdAt: g.createdAt,
    })),
  };
}

async function loadGameWithGuesses(gameId: number) {
  const [game] = await db
    .select()
    .from(gamesTable)
    .where(eq(gamesTable.id, gameId));
  if (!game) return null;
  const guesses = await db
    .select()
    .from(guessesTable)
    .where(eq(guessesTable.gameId, gameId))
    .orderBy(guessesTable.attemptNumber);
  return { game, guesses };
}

router.get("/games", async (_req, res): Promise<void> => {
  const games = await db
    .select()
    .from(gamesTable)
    .orderBy(desc(gamesTable.createdAt))
    .limit(RECENT_GAMES_LIMIT);

  const results = await Promise.all(
    games.map(async (game) => {
      const guesses = await db
        .select()
        .from(guessesTable)
        .where(eq(guessesTable.gameId, game.id))
        .orderBy(guessesTable.attemptNumber);
      return serializeGame(game, guesses);
    }),
  );

  res.json(ListGamesResponse.parse(results));
});

router.post("/games", async (req, res): Promise<void> => {
  const parsed = CreateGameBody.safeParse(req.body ?? {});
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid game input");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { min, max, maxAttempts } = parsed.data;

  if (max <= min) {
    res.status(400).json({ error: "max must be greater than min" });
    return;
  }
  if (max - min > MAX_RANGE) {
    res.status(400).json({ error: "range is too large" });
    return;
  }
  if (maxAttempts < 1 || maxAttempts > MAX_ATTEMPTS_CAP) {
    res
      .status(400)
      .json({ error: `maxAttempts must be between 1 and ${MAX_ATTEMPTS_CAP}` });
    return;
  }

  const target = Math.floor(Math.random() * (max - min + 1)) + min;

  const [game] = await db
    .insert(gamesTable)
    .values({
      min,
      max,
      maxAttempts,
      attemptsUsed: 0,
      status: "in_progress",
      target,
    })
    .returning();

  req.log.info({ gameId: game.id }, "Game created");

  res.status(201).json(CreateGameResponse.parse(serializeGame(game, [])));
});

router.get("/games/stats", async (_req, res): Promise<void> => {
  const [row] = await db
    .select({
      totalGames: sql<number>`count(*)::int`,
      wins: sql<number>`count(*) filter (where ${gamesTable.status} = 'won')::int`,
      losses: sql<number>`count(*) filter (where ${gamesTable.status} = 'lost')::int`,
      inProgress: sql<number>`count(*) filter (where ${gamesTable.status} = 'in_progress')::int`,
      bestAttempts: sql<number | null>`min(${gamesTable.attemptsUsed}) filter (where ${gamesTable.status} = 'won')`,
      averageAttemptsToWin: sql<number | null>`avg(${gamesTable.attemptsUsed}) filter (where ${gamesTable.status} = 'won')`,
    })
    .from(gamesTable);

  const finished = row.wins + row.losses;
  const winRate = finished > 0 ? row.wins / finished : 0;

  res.json(
    GetGameStatsResponse.parse({
      totalGames: row.totalGames,
      wins: row.wins,
      losses: row.losses,
      inProgress: row.inProgress,
      winRate,
      bestAttempts: row.bestAttempts,
      averageAttemptsToWin:
        row.averageAttemptsToWin !== null
          ? Number(row.averageAttemptsToWin)
          : null,
    }),
  );
});

router.get("/games/:id", async (req, res): Promise<void> => {
  const params = GetGameParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const loaded = await loadGameWithGuesses(params.data.id);
  if (!loaded) {
    res.status(404).json({ error: "Game not found" });
    return;
  }

  res.json(
    GetGameResponse.parse(serializeGame(loaded.game, loaded.guesses)),
  );
});

router.post("/games/:id/guesses", async (req, res): Promise<void> => {
  const params = SubmitGuessParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = SubmitGuessBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const loaded = await loadGameWithGuesses(params.data.id);
  if (!loaded) {
    res.status(404).json({ error: "Game not found" });
    return;
  }

  const { game, guesses } = loaded;

  if (game.status !== "in_progress") {
    res.status(400).json({ error: "Game has already finished" });
    return;
  }

  const { value } = parsed.data;
  if (value < game.min || value > game.max) {
    res
      .status(400)
      .json({ error: `Guess must be between ${game.min} and ${game.max}` });
    return;
  }

  const attemptNumber = game.attemptsUsed + 1;
  const result: "higher" | "lower" | "correct" =
    value === game.target ? "correct" : value < game.target ? "higher" : "lower";

  const [guess] = await db
    .insert(guessesTable)
    .values({
      gameId: game.id,
      value,
      result,
      attemptNumber,
    })
    .returning();

  const isWon = result === "correct";
  const isLost = !isWon && attemptNumber >= game.maxAttempts;
  const nextStatus = isWon ? "won" : isLost ? "lost" : "in_progress";

  const [updatedGame] = await db
    .update(gamesTable)
    .set({
      attemptsUsed: attemptNumber,
      status: nextStatus,
      finishedAt: nextStatus === "in_progress" ? null : new Date(),
    })
    .where(eq(gamesTable.id, game.id))
    .returning();

  req.log.info(
    { gameId: game.id, attemptNumber, result, status: nextStatus },
    "Guess submitted",
  );

  res.json(
    SubmitGuessResponse.parse({
      guess: {
        id: guess.id,
        gameId: guess.gameId,
        value: guess.value,
        result: guess.result,
        attemptNumber: guess.attemptNumber,
        createdAt: guess.createdAt,
      },
      game: serializeGame(updatedGame, [...guesses, guess]),
    }),
  );
});

export default router;
