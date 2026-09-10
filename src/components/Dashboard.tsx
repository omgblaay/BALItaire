import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Trophy, Clock, Target, Calendar, TrendingUp, RefreshCw, User, Award, GamepadIcon, Zap } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface DashboardProps {
  user: any;
}

interface PlayerStats {
  totalGames: number;
  gamesWon: number;
  winRate: number;
  averageMoves: number;
  bestTime: number;
  totalScore: number;
  dailyChallengesCompleted: number;
}

interface LeaderboardEntry {
  rank: number;
  name: string;
  score: number;
  gamesWon: number;
  winRate: number;
  averageMoves?: number;
  bestTime?: number;
}

interface DailyLeaderboardEntry {
  rank: number;
  name: string;
  score: number;
  moves: number;
  time: number;
  userId: string;
}

interface RecentGame {
  won: boolean;
  moves: number;
  score: number;
  time: number;
  isDailyChallenge: boolean;
  date: string;
  timestamp: string;
}

export function Dashboard({ user }: DashboardProps) {
  const [playerStats, setPlayerStats] = useState<PlayerStats | null>(null);
  const [globalLeaderboard, setGlobalLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [dailyLeaderboard, setDailyLeaderboard] = useState<DailyLeaderboardEntry[]>([]);
  const [recentGames, setRecentGames] = useState<RecentGame[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDashboardData();
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('📊 Fetching dashboard data for user:', user.id);
      
      // Fetch player stats
      const statsResponse = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-e406d9b9/player-stats/${user.id}`, 
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      );
      
      if (statsResponse.ok) {
        const stats = await statsResponse.json();
        console.log('📊 Player stats loaded:', stats);
        setPlayerStats(stats);
      } else {
        console.error('Failed to fetch player stats:', statsResponse.status);
      }

      // Fetch global and daily leaderboards
      const leaderboardResponse = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-e406d9b9/leaderboard`, 
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      );
      
      if (leaderboardResponse.ok) {
        const leaderboardData = await leaderboardResponse.json();
        console.log('🏆 Leaderboard data loaded:', leaderboardData);
        console.log('📅 Daily leaderboard entries:', leaderboardData.daily);
        setGlobalLeaderboard(leaderboardData.global || []);
        setDailyLeaderboard(leaderboardData.daily || []);
      } else {
        console.error('Failed to fetch leaderboard:', leaderboardResponse.status);
      }

      // Fetch recent games
      const recentGamesResponse = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-e406d9b9/recent-games/${user.id}?limit=5`, 
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      );
      
      if (recentGamesResponse.ok) {
        const recentGamesData = await recentGamesResponse.json();
        console.log('🎮 Recent games loaded:', recentGamesData);
        setRecentGames(recentGamesData.games || []);
      } else {
        console.error('Failed to fetch recent games:', recentGamesResponse.status);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setError('Failed to load dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds: number | string | undefined | null): string => {
    // Handle invalid values
    if (seconds === undefined || seconds === null || isNaN(Number(seconds))) {
      return '--:--';
    }
    
    const numSeconds = Math.floor(Number(seconds));
    const minutes = Math.floor(numSeconds / 60);
    const remainingSeconds = numSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto p-4">
        <div className="flex items-center justify-center py-12">
          <div className="text-white text-center">
            <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4" />
            <p>Loading dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto p-4">
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <p className="text-red-400 mb-4">{error}</p>
            <Button onClick={fetchDashboardData} variant="outline" className="border-white/20 text-white">
              <RefreshCw className="h-4 w-4 mr-2" />
              Try Again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return <DashboardContent user={user} playerStats={playerStats} globalLeaderboard={globalLeaderboard} dailyLeaderboard={dailyLeaderboard} recentGames={recentGames} fetchDashboardData={fetchDashboardData} />;
}

export function DashboardContent({ user, playerStats, globalLeaderboard, dailyLeaderboard, recentGames, fetchDashboardData }: {
  user: any; playerStats: PlayerStats | null; globalLeaderboard: LeaderboardEntry[]; dailyLeaderboard: DailyLeaderboardEntry[]; recentGames: RecentGame[]; fetchDashboardData: () => void;
}) {
  const formatTime = (seconds: number | string | undefined | null) => {
    if (seconds == null || !Number.isFinite(Number(seconds))) return '--:--';
    const value = Math.floor(Number(seconds));
    return `${Math.floor(value / 60).toString().padStart(2, '0')}:${(value % 60).toString().padStart(2, '0')}`;
  };
  return (
    <div className="pixel-page space-y-6">
      {/* Welcome Header */}
      <div className="records-welcome">
        <div className="flex items-center gap-4">
          <Avatar className="h-16 w-16">
            <AvatarFallback className="bg-white/20 text-white text-xl">
              {user.email?.[0]?.toUpperCase() || 'U'}
            </AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-2xl font-bold text-white">The record room.</h1>
            <p className="text-white/70">{user.email}</p>
          </div>
          <div className="ml-auto">
            <Button onClick={fetchDashboardData} variant="outline" size="sm" className="border-white/20 text-white">
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>
        </div>
      </div>

      {/* Player Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-white/10 backdrop-blur-sm border-white/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-white">Total Games</CardTitle>
            <GamepadIcon className="h-4 w-4 text-blue-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{playerStats?.totalGames || 0}</div>
            <p className="text-xs text-white/60">
              {playerStats?.gamesWon || 0} won
            </p>
          </CardContent>
        </Card>

        <Card className="bg-white/10 backdrop-blur-sm border-white/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-white">Win Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">
              {((playerStats?.winRate || 0) * 100).toFixed(1)}%
            </div>
            <p className="text-xs text-white/60">Success rate</p>
          </CardContent>
        </Card>

        <Card className="bg-white/10 backdrop-blur-sm border-white/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-white">Best Time</CardTitle>
            <Clock className="h-4 w-4 text-yellow-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">
              {playerStats?.bestTime ? formatTime(playerStats.bestTime) : '--:--'}
            </div>
            <p className="text-xs text-white/60">Personal best</p>
          </CardContent>
        </Card>

        <Card className="bg-white/10 backdrop-blur-sm border-white/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-white">Daily Challenges</CardTitle>
            <Calendar className="h-4 w-4 text-purple-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{playerStats?.dailyChallengesCompleted || 0}</div>
            <p className="text-xs text-white/60">Completed</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs for different sections */}
      <Tabs defaultValue="leaderboards" className="w-full">
        <TabsList className="grid w-full grid-cols-3 bg-white/10 border-white/20">
          <TabsTrigger value="leaderboards" className="text-white data-[state=active]:bg-white/20">
            Leaderboards
          </TabsTrigger>
          <TabsTrigger value="achievements" className="text-white data-[state=active]:bg-white/20">
            Achievements
          </TabsTrigger>
          <TabsTrigger value="recent" className="text-white data-[state=active]:bg-white/20">
            Recent games
          </TabsTrigger>
        </TabsList>

        <TabsContent value="leaderboards" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Global Leaderboard */}
            <Card className="bg-white/10 backdrop-blur-sm border-white/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-white">
                  <Trophy className="h-5 w-5 text-yellow-500" />
                  Global Leaderboard
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {globalLeaderboard.slice(0, 10).map((entry) => (
                    <div key={entry.rank} className="flex items-center justify-between p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                          entry.rank === 1 ? 'bg-yellow-500/20 text-yellow-400' :
                          entry.rank === 2 ? 'bg-gray-500/20 text-gray-400' :
                          entry.rank === 3 ? 'bg-orange-500/20 text-orange-400' :
                          'bg-white/20 text-white'
                        }`}>
                          {entry.rank <= 3 ? (
                            entry.rank === 1 ? '🥇' : entry.rank === 2 ? '🥈' : '🥉'
                          ) : (
                            entry.rank
                          )}
                        </div>
                        <Avatar className="w-8 h-8">
                          <AvatarFallback className="bg-white/20 text-white text-xs">
                            {entry.name.slice(-2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="text-sm font-medium text-white">{entry.name}</div>
                          <div className="text-xs text-white/60">
                            {entry.gamesWon} wins • {(entry.winRate * 100).toFixed(1)}% WR
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-white">{entry.score.toLocaleString()}</div>
                        <div className="text-xs text-white/60">total score</div>
                      </div>
                    </div>
                  ))}
                  {globalLeaderboard.length === 0 && (
                    <div className="text-center text-white/60 py-8">
                      <Trophy className="h-12 w-12 mx-auto mb-4 opacity-30" />
                      <p>No players yet. Be the first!</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Daily Challenge Leaderboard */}
            <Card className="bg-white/10 backdrop-blur-sm border-white/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-white">
                  <Calendar className="h-5 w-5 text-blue-500" />
                  Today's Challenge
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {dailyLeaderboard.slice(0, 10).map((entry) => (
                    <div key={entry.rank} className="flex items-center justify-between p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                          entry.rank === 1 ? 'bg-yellow-500/20 text-yellow-400' :
                          entry.rank === 2 ? 'bg-gray-500/20 text-gray-400' :
                          entry.rank === 3 ? 'bg-orange-500/20 text-orange-400' :
                          'bg-white/20 text-white'
                        }`}>
                          {entry.rank <= 3 ? (
                            entry.rank === 1 ? '🥇' : entry.rank === 2 ? '🥈' : '🥉'
                          ) : (
                            entry.rank
                          )}
                        </div>
                        <Avatar className="w-8 h-8">
                          <AvatarFallback className="bg-white/20 text-white text-xs">
                            {entry.name.slice(-2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="text-sm font-medium text-white">{entry.name}</div>
                          <div className="text-xs text-white/60">
                            {entry.moves || '--'} moves • {formatTime(entry.time)}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-white">{entry.score.toLocaleString()}</div>
                        <div className="text-xs text-white/60">score</div>
                      </div>
                    </div>
                  ))}
                  {dailyLeaderboard.length === 0 && (
                    <div className="text-center text-white/60 py-8">
                      <Calendar className="h-12 w-12 mx-auto mb-4 opacity-30" />
                      <p>No completions today.</p>
                      <p className="text-sm mt-2">Try the daily challenge!</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="achievements" className="space-y-6">
          <Card className="bg-white/10 backdrop-blur-sm border-white/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-white">
                <Award className="h-5 w-5 text-yellow-500" />
                Achievements
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* First Game */}
                <div className={`p-4 rounded-lg border-2 transition-all ${
                  playerStats?.totalGames && playerStats.totalGames >= 1
                    ? 'bg-green-500/20 border-green-500/50'
                    : 'bg-white/5 border-white/20'
                }`}>
                  <div className="text-center">
                    <div className="text-2xl mb-2">🎮</div>
                    <h3 className="font-medium text-white">First Game</h3>
                    <p className="text-xs text-white/60 mt-1">Play your first game</p>
                  </div>
                </div>

                {/* First Win */}
                <div className={`p-4 rounded-lg border-2 transition-all ${
                  playerStats?.gamesWon && playerStats.gamesWon >= 1
                    ? 'bg-green-500/20 border-green-500/50'
                    : 'bg-white/5 border-white/20'
                }`}>
                  <div className="text-center">
                    <div className="text-2xl mb-2">🏆</div>
                    <h3 className="font-medium text-white">First Victory</h3>
                    <p className="text-xs text-white/60 mt-1">Win your first game</p>
                  </div>
                </div>

                {/* 10 Wins */}
                <div className={`p-4 rounded-lg border-2 transition-all ${
                  playerStats?.gamesWon && playerStats.gamesWon >= 10
                    ? 'bg-green-500/20 border-green-500/50'
                    : 'bg-white/5 border-white/20'
                }`}>
                  <div className="text-center">
                    <div className="text-2xl mb-2">⚡</div>
                    <h3 className="font-medium text-white">10 Victories</h3>
                    <p className="text-xs text-white/60 mt-1">Win 10 games</p>
                  </div>
                </div>

                {/* 50% Win Rate */}
                <div className={`p-4 rounded-lg border-2 transition-all ${
                  playerStats?.winRate && playerStats.winRate >= 0.5
                    ? 'bg-green-500/20 border-green-500/50'
                    : 'bg-white/5 border-white/20'
                }`}>
                  <div className="text-center">
                    <div className="text-2xl mb-2">📈</div>
                    <h3 className="font-medium text-white">Consistent Player</h3>
                    <p className="text-xs text-white/60 mt-1">Maintain 50% win rate</p>
                  </div>
                </div>

                {/* Daily Challenge */}
                <div className={`p-4 rounded-lg border-2 transition-all ${
                  playerStats?.dailyChallengesCompleted && playerStats.dailyChallengesCompleted >= 1
                    ? 'bg-green-500/20 border-green-500/50'
                    : 'bg-white/5 border-white/20'
                }`}>
                  <div className="text-center">
                    <div className="text-2xl mb-2">📅</div>
                    <h3 className="font-medium text-white">Challenge Accepted</h3>
                    <p className="text-xs text-white/60 mt-1">Complete a daily challenge</p>
                  </div>
                </div>

                {/* Week Warrior */}
                <div className={`p-4 rounded-lg border-2 transition-all ${
                  playerStats?.dailyChallengesCompleted && playerStats.dailyChallengesCompleted >= 7
                    ? 'bg-green-500/20 border-green-500/50'
                    : 'bg-white/5 border-white/20'
                }`}>
                  <div className="text-center">
                    <div className="text-2xl mb-2">🔥</div>
                    <h3 className="font-medium text-white">Week Warrior</h3>
                    <p className="text-xs text-white/60 mt-1">Complete 7 daily challenges</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="recent" className="space-y-6">
          <Card className="bg-white/10 backdrop-blur-sm border-white/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-white">
                <Clock className="h-5 w-5 text-blue-500" />
                Recent Games
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentGames.map((game, index) => (
                  <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-white/5">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        game.won ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                      }`}>
                        {game.won ? '✓' : '✗'}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-white">
                            {game.won ? 'Victory' : 'Game'}
                          </span>
                          {game.isDailyChallenge && (
                            <Badge variant="outline" className="border-purple-400/50 text-purple-400 text-xs">
                              Daily
                            </Badge>
                          )}
                        </div>
                        <div className="text-xs text-white/60">
                          {new Date(game.timestamp).toLocaleDateString()} • {formatTime(game.time)}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold text-white">{game.score} pts</div>
                      <div className="text-xs text-white/60">{game.moves} moves</div>
                    </div>
                  </div>
                ))}
                {recentGames.length === 0 && (
                  <div className="text-center text-white/60 py-8">
                    <GamepadIcon className="h-12 w-12 mx-auto mb-4 opacity-30" />
                    <p>No recent games.</p>
                    <p className="text-sm mt-2">Start playing to see your history!</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}