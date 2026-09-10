import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Button } from "./ui/button";
import {
  RefreshCw,
  Lightbulb,
  Undo,
  Pause,
  Play,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { GameSettings } from "./Settings";
import { elapsedGameSeconds } from "../utils/gameTime";

interface GameState {
  deck: any[];
  waste: any[];
  foundations: {
    hearts: any[];
    diamonds: any[];
    clubs: any[];
    spades: any[];
  };
  tableau: any[][];
  moves: number;
  score: number;
  startTime: number | null;
  gameWon: boolean;
  endTime?: number;
}

interface GameControlsProps {
  gameState: GameState;
  onNewGame: () => void;
  onHint: () => void;
  onUndo: () => void;
  canUndo: boolean;
  hintHighlight: any;
  isDailyChallenge?: boolean;
  gameSettings: GameSettings;
  gameScale?: number;
}

export function GameControls({
  gameState,
  onNewGame,
  onHint,
  onUndo,
  canUndo,
  hintHighlight,
  isDailyChallenge = false,
  gameSettings,
  gameScale = 1,
}: GameControlsProps) {

  const [showNewGameConfirm, setShowNewGameConfirm] =
    useState(false);
  const [gameTime, setGameTime] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (gameState.startTime === null) setIsPaused(false);
  }, [gameState.startTime]);

  // A fresh deal has no start time. Hints and idle time do not start the clock.
  useEffect(() => {
    if (gameState.startTime === null) {
      setGameTime(0);
      return;
    }
    if (isPaused) return;
    const updateTime = () => setGameTime(elapsedGameSeconds(gameState.startTime, gameState.endTime));
    updateTime();
    if (!gameSettings.showTimer || gameState.gameWon) return;
    const interval = setInterval(updateTime, 250);
    return () => clearInterval(interval);
  }, [gameState.startTime, gameState.endTime, gameState.gameWon, gameSettings.showTimer, isPaused]);

  const formatTime = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${remainingSeconds.toString().padStart(2, "0")}`;
  };

  const handleNewGameClick = () => {
    if (gameState.moves > 0 && !gameState.gameWon) {
      setShowNewGameConfirm(true);
    } else {
      onNewGame();
    }
  };

  const handleConfirmNewGame = () => {
    setShowNewGameConfirm(false);
    onNewGame();
  };

  const togglePause = () => {
    setIsPaused(!isPaused);
  };

  return (
    <>
      <aside className="game-console" aria-label="Game controls">
        <div className="console-heading"><span className="pixel-eyebrow">{isDailyChallenge ? 'DAILY DEAL' : 'CLASSIC SOLITAIRE'}</span><h1>Klondike<span className="console-dot">.</span></h1><p>52 cards. Your next win.</p></div>
        <div className="console-score"><span className="pixel-eyebrow">SCORE</span><strong>{String(gameState.score).padStart(4, "0")}</strong></div>
        <div className="console-stats">
          <div><span className="pixel-eyebrow">MOVES</span><strong>{String(gameState.moves).padStart(2, "0")}</strong></div>
          {gameSettings.showTimer && <div><span className="pixel-eyebrow">TIME</span><strong>{formatTime(gameTime)}</strong></div>}
        </div>
        <div className="console-actions">
          <Button className="pixel-primary" onClick={handleNewGameClick}><RefreshCw size={16} />{isDailyChallenge ? "Restart deal" : "New game"}</Button>
          <div className="console-tools"><Button variant="outline" onClick={onUndo} disabled={!canUndo}><Undo size={16} />Undo</Button><Button variant="outline" onClick={onHint} aria-pressed={!!hintHighlight}><Lightbulb size={16} />{hintHighlight ? "Clear hint" : "Hint"}</Button></div>
          {gameSettings.showTimer && <Button variant="ghost" onClick={togglePause}><Pause size={16} />Pause game</Button>}
        </div>
        <div className="console-footer"><span className="status-pixel" />DRAW 1<span>♠ ♥ ♣ ♦</span></div>
      </aside>

      {/* Pause overlay */}
      {isPaused && gameSettings.showTimer && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 flex items-center justify-center"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="pixel-modal p-8 text-center"
          >
            <Pause className="h-16 w-16 text-white mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-white mb-2">
              Game Paused
            </h2>
            <p className="text-white/70 mb-6">
              Click play to continue
            </p>
            <Button
              onClick={togglePause}
              className="bg-white/20 hover:bg-white/30 text-white border-white/20"
            >
              <Play className="mr-2 h-4 w-4" />
              Resume Game
            </Button>
          </motion.div>
        </motion.div>
      )}

      {/* New Game Confirmation Dialog */}
      <Dialog
        open={showNewGameConfirm}
        onOpenChange={setShowNewGameConfirm}
      >
        <DialogContent className="bg-[#232323] border-white/20 text-white">
          <DialogHeader>
            <DialogTitle>
              {isDailyChallenge
                ? "Reset Daily Challenge?"
                : "Start New Game?"}
            </DialogTitle>
            <DialogDescription className="text-white/70">
              {isDailyChallenge
                ? "This will reset your current daily challenge progress. You can try again with the same layout."
                : "This will end your current game and start a new one. Your progress will be lost."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowNewGameConfirm(false)}
              className="border-white/20 text-white hover:bg-white/10"
            >
              Cancel
            </Button>
            <Button
              onClick={handleConfirmNewGame}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {isDailyChallenge
                ? "Reset Challenge"
                : "Start New Game"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}