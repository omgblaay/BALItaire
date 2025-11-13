import React, { useState, useEffect, useMemo } from "react";
import { motion } from "motion/react";
import { Button } from "./ui/button";
import {
  RefreshCw,
  Lightbulb,
  Undo,
  Calendar,
  Home,
  Pause,
  Play,
  RotateCcw,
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
  startTime: number;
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
  const tableauWidth = useMemo(() => {
    return (7 * 250 + 6 * 24) * gameScale; // 7 cards + 6 gaps
  }, [gameScale]);

  const [showNewGameConfirm, setShowNewGameConfirm] =
    useState(false);
  const [gameTime, setGameTime] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Timer effect
  useEffect(() => {
    if (
      !gameSettings.showTimer ||
      gameState.gameWon ||
      isPaused
    )
      return;

    const interval = setInterval(() => {
      const currentTime = gameState.endTime || Date.now();
      const elapsed = Math.floor(
        (currentTime - gameState.startTime) / 1000,
      );
      setGameTime(elapsed);
    }, 1000);

    return () => clearInterval(interval);
  }, [
    gameState.startTime,
    gameState.endTime,
    gameState.gameWon,
    gameSettings.showTimer,
    isPaused,
  ]);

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
        <div className="bg-gradient-to-t from-[#232323] to-transparent pt-8 pb-6">
          <div 
            className="mx-auto flex flex-row justify-between"
            style={{ width: `${tableauWidth}px` }}
          >
            {/* Stats row */}
            
            <div className="flex items-center justify-center gap-8 mb-4">
              <Button
                onClick={handleNewGameClick}
                variant="outline"
                size="sm"
                className="border-white/20 text-white hover:bg-white/10 hover:border-white/40 transition-all duration-200"
              >
                {isDailyChallenge ? (
                  <>
                    <RotateCcw className="mr-2 h-4 w-4" />
                    Reset
                  </>
                ) : (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4" />
                    New Game
                  </>
                )}
              </Button>
              <div className="flex items-center gap-2 text-white/80">
                <span className="text-sm font-medium">
                  Moves:
                </span>
                <span className="text-lg font-mono">
                  {gameState.moves}
                </span>
              </div>

              <div className="flex items-center gap-2 text-white/80">
                <span className="text-sm font-medium">
                  Score:
                </span>
                <span className="text-lg font-mono">
                  {gameState.score}
                </span>
              </div>

              {gameSettings.showTimer && (
                <div className="flex items-center gap-2 text-white/80">
                  <span className="text-sm font-medium">
                    Time:
                  </span>
                  <span className="text-lg font-mono">
                    {formatTime(gameTime)}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={togglePause}
                    className="p-1 h-6 w-6 text-white/60 hover:text-white"
                  >
                    {isPaused ? (
                      <Play className="h-3 w-3" />
                    ) : (
                      <Pause className="h-3 w-3" />
                    )}
                  </Button>
                </div>
              )}

              {isDailyChallenge && (
                <div className="flex items-center gap-2 text-purple-400">
                  <Calendar className="h-4 w-4" />
                  <span className="text-sm font-medium">
                    Daily Challenge
                  </span>
                </div>
              )}
            </div>

            {/* Controls row */}
            <div className="flex items-center justify-center gap-3">
              

              <Button
                onClick={onUndo}
                disabled={!canUndo}
                variant="outline"
                size="sm"
                className="border-gray/20 text-white hover:bg-gray/10 hover:border-gray/40 transition-all duration-200"
              >
                <Undo className="mr-2 h-4 w-4" />
                Undo
              </Button>

              <Button
                onClick={onHint}
                variant="outline"
                size="sm"
                className={`border-white/20 text-white hover:bg-white/10 hover:border-white/40 transition-all duration-200 ${
                  hintHighlight
                    ? "bg-yellow-500/20 border-yellow-400/40"
                    : ""
                }`}
              >
                <Lightbulb className="mr-2 h-4 w-4" />
                {hintHighlight ? "Clear Hint" : "Hint"}
              </Button>
            </div>
          </div>
        </div>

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
            className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-8 text-center"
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