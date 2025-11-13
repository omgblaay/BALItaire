import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "./ui/button";
import {
  Trophy,
  Star,
  Clock,
  Target,
  Calendar,
} from "lucide-react";

interface GameStats {
  moves: number;
  score: number;
  time: number;
  isDailyChallenge?: boolean;
}

interface VictoryDialogProps {
  isOpen: boolean;
  gameStats: GameStats;
  onNewGame: () => void;
  onViewDashboard?: () => void;
}

export function VictoryDialog({
  isOpen,
  gameStats,
  onNewGame,
  onViewDashboard,
}: VictoryDialogProps) {
  const formatTime = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${remainingSeconds.toString().padStart(2, "0")}`;
  };

  const getPerformanceRating = () => {
    if (gameStats.moves <= 100)
      return {
        rating: "Excellent!",
        color: "text-yellow-400",
        stars: 3,
      };
    if (gameStats.moves <= 150)
      return {
        rating: "Great!",
        color: "text-blue-400",
        stars: 2,
      };
    return {
      rating: "Good!",
      color: "text-green-400",
      stars: 1,
    };
  };

  const performance = getPerformanceRating();

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ scale: 0.7, opacity: 0, y: 50 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.7, opacity: 0, y: 50 }}
            transition={{
              type: "spring",
              duration: 0.5,
              bounce: 0.3,
            }}
            className="bg-gradient-to-br from-[#2a2a2a] to-[#1a1a1a] border border-white/20 rounded-3xl p-8 max-w-md w-full text-center shadow-2xl"
          >
            {/* Celebration Animation */}
            <motion.div
              initial={{ rotate: -10, scale: 0.8 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={{
                delay: 0.2,
                type: "spring",
                bounce: 0.5,
              }}
              className="mb-6"
            >
              <div className="relative">
                <Trophy className="h-20 w-20 text-yellow-400 mx-auto" />
                {/* Animated stars */}
                {[...Array(performance.stars)].map((_, i) => (
                  <motion.div
                    key={i}
                    initial={{ scale: 0, rotate: 0 }}
                    animate={{ scale: 1, rotate: 360 }}
                    transition={{
                      delay: 0.4 + i * 0.2,
                      duration: 0.6,
                    }}
                    className="absolute"
                    style={{
                      top: `${20 + i * 10}%`,
                      left: `${15 + i * 25}%`,
                    }}
                  >
                    <Star className="h-4 w-4 text-yellow-400 fill-current" />
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Title */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <h1 className="text-3xl font-bold text-white mb-2">
                🎉 Congratulations!
              </h1>
              <p
                className={`text-xl font-semibold mb-4 ${performance.color}`}
              >
                {performance.rating}
              </p>
              {gameStats.isDailyChallenge && (
                <div className="flex items-center justify-center gap-2 text-purple-400 mb-4">
                  <Calendar className="h-5 w-5" />
                  <span className="font-medium">
                    Daily Challenge Complete!
                  </span>
                </div>
              )}
            </motion.div>

            {/* Stats Grid */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="grid grid-cols-3 gap-4 mb-8"
            >
              <div className="bg-white/5 rounded-xl p-4">
                <Target className="h-6 w-6 text-blue-400 mx-auto mb-2" />
                <p className="text-2xl font-bold text-white">
                  {gameStats.moves}
                </p>
                <p className="text-sm text-white/70">Moves</p>
              </div>

              <div className="bg-white/5 rounded-xl p-4">
                <Star className="h-6 w-6 text-yellow-400 mx-auto mb-2" />
                <p className="text-2xl font-bold text-white">
                  {gameStats.score}
                </p>
                <p className="text-sm text-white/70">Score</p>
              </div>

              <div className="bg-white/5 rounded-xl p-4">
                <Clock className="h-6 w-6 text-green-400 mx-auto mb-2" />
                <p className="text-2xl font-bold text-white">
                  {formatTime(gameStats.time)}
                </p>
                <p className="text-sm text-white/70">Time</p>
              </div>
            </motion.div>

            {/* Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="flex flex-col gap-3"
            >
              <Button
                onClick={onNewGame}
                className="w-full border border-gray-400 text-lg text-white hover:bg-gray-100/10 hover:border-gray-400/40 py-5 rounded-xl transition-all duration-200"
              >
                {gameStats.isDailyChallenge
                  ? "Play Again"
                  : "New Game"}
              </Button>

              {onViewDashboard && (
                <Button
                  onClick={onViewDashboard}
                  variant="outline"
                  className="w-full border-gray/10 text-white hover:bg-gray/10 hover:border-gray/40 py-3 rounded-xl transition-all duration-200"
                >
                  View Dashboard
                </Button>
              )}
            </motion.div>

            {gameStats.isDailyChallenge && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="text-sm text-white/60 mt-4"
              >
                Come back tomorrow for a new challenge!
              </motion.p>
            )}
          </motion.div>

          {/* Background confetti effect */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {[...Array(20)].map((_, i) => (
              <motion.div
                key={i}
                initial={{
                  opacity: 0,
                  y: -100,
                  x: Math.random() * window.innerWidth,
                  rotate: 0,
                  scale: 0,
                }}
                animate={{
                  opacity: [0, 1, 0],
                  y: window.innerHeight + 100,
                  rotate: 360,
                  scale: [0, 1, 0],
                }}
                transition={{
                  duration: 3,
                  delay: Math.random() * 2,
                  repeat: Infinity,
                  repeatDelay: Math.random() * 3,
                }}
                className="absolute w-3 h-3 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full"
              />
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}