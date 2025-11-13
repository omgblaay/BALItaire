import React from "react";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Avatar, AvatarFallback } from "./ui/avatar";
import {
  LogOut,
  User,
  Trophy,
  Calendar,
  Home,
  Settings,
} from "lucide-react";

interface HeaderProps {
  user: any;
  currentView: string;
  setCurrentView: (view: string) => void;
  onSignOut: () => void;
}

export function Header({
  user,
  currentView,
  setCurrentView,
  onSignOut,
}: HeaderProps) {
  return (
    <div className="bg-black/20 backdrop-blur-sm border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <h1 className="text-2xl text-white">
            Giga solitaire es
          </h1>

          <nav className="flex items-center gap-2">
            <Button
              variant={
                currentView === "game" ? "secondary" : "ghost"
              }
              size="sm"
              onClick={() => setCurrentView("game")}
              className={
                currentView === "game"
                  ? ""
                  : "text-white hover:bg-white/20 border-0"
              }
            >
              <Home className="w-4 h-4 mr-2" />
              Play
            </Button>

            <Button
              variant={
                currentView === "challenges"
                  ? "secondary"
                  : "ghost"
              }
              size="sm"
              onClick={() => setCurrentView("challenges")}
              className={
                currentView === "challenges"
                  ? ""
                  : "text-white hover:bg-white/20 border-0"
              }
            >
              <Calendar className="w-4 h-4 mr-2" />
              Daily Challenge
            </Button>

            <Button
              variant={
                currentView === "dashboard"
                  ? "secondary"
                  : "ghost"
              }
              size="sm"
              onClick={() => setCurrentView("dashboard")}
              className={
                currentView === "dashboard"
                  ? ""
                  : "text-white hover:bg-white/20 border-0"
              }
            >
              <Trophy className="w-4 h-4 mr-2" />
              Leaderboard
            </Button>

            <Button
              variant={
                currentView === "settings"
                  ? "secondary"
                  : "ghost"
              }
              size="sm"
              onClick={() => setCurrentView("settings")}
              className={
                currentView === "settings"
                  ? ""
                  : "text-white hover:bg-white/20 border-0"
              }
            >
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </Button>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 text-white">
            <Avatar className="w-8 h-8">
              <AvatarFallback className="bg-white/20 text-white">
                {user?.user_metadata?.name?.[0]?.toUpperCase() ||
                  user?.email?.[0]?.toUpperCase() ||
                  "U"}
              </AvatarFallback>
            </Avatar>
            <span className="text-sm">
              {user?.user_metadata?.name || user?.email}
            </span>
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={onSignOut}
            className="text-white hover:bg-white/20 border-0"
          >
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}