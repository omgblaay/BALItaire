import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3'
import { cors } from 'npm:hono/cors'
import { Hono } from 'npm:hono'
import { logger } from 'npm:hono/logger'
import * as kv from './kv_store.tsx'

const app = new Hono()

// Enable CORS for all routes
app.use('*', cors())
app.use('*', logger(console.log))

// Initialize Supabase client
const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
)

// Helper function to get today's date key for daily challenges
function getTodayKey(): string {
  const today = new Date()
  today.setUTCHours(0, 0, 0, 0) // Reset to midnight UTC
  return `daily_challenge_${today.toISOString().split('T')[0]}`
}

// Helper function to generate a seeded deck
function createSeededDeck(seed: number): any[] {
  // Create a deterministic random number generator using the seed
  let currentSeed = seed
  const seededRandom = () => {
    currentSeed = (currentSeed * 9301 + 49297) % 233280
    return currentSeed / 233280
  }

  const suits = ['hearts', 'diamonds', 'clubs', 'spades']
  const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']
  
  // Create deck
  const deck = []
  for (let suitIndex = 0; suitIndex < suits.length; suitIndex++) {
    const suit = suits[suitIndex]
    for (let rankIndex = 0; rankIndex < ranks.length; rankIndex++) {
      const rank = ranks[rankIndex]
      deck.push({
        id: `${suit}-${rank}`,
        suit: suit,
        rank,
        color: suit === 'hearts' || suit === 'diamonds' ? 'red' : 'black',
        faceUp: false,
        value: rankIndex + 1,
      })
    }
  }

  // Shuffle using seeded random
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(seededRandom() * (i + 1))
    ;[deck[i], deck[j]] = [deck[j], deck[i]]
  }

  return deck
}

// Helper function to generate daily challenge
async function generateDailyChallenge(): Promise<any> {
  const today = new Date()
  today.setUTCHours(0, 0, 0, 0)
  
  // Use date as seed for consistency
  const seed = Math.floor(today.getTime() / 86400000) // Days since epoch
  const deck = createSeededDeck(seed)
  
  // Set up tableau (same logic as regular game)
  const tableau = Array(7).fill(null).map(() => [])
  let cardIndex = 0
  
  for (let col = 0; col < 7; col++) {
    for (let row = 0; row <= col; row++) {
      const card = deck[cardIndex++]
      card.faceUp = row === col
      tableau[col].push(card)
    }
  }
  
  const remainingDeck = deck.slice(cardIndex).map(card => ({ ...card, faceUp: false }))
  
  return {
    date: today.toISOString().split('T')[0],
    seed,
    deck: remainingDeck,
    tableau,
    foundations: {
      hearts: [],
      diamonds: [],
      clubs: [],
      spades: [],
    },
    waste: [],
    createdAt: today.toISOString()
  }
}

// Get current daily challenge
app.get('/make-server-e406d9b9/daily-challenge', async (c) => {
  try {
    const todayKey = getTodayKey()
    console.log('Fetching daily challenge for key:', todayKey)
    
    // Try to get existing challenge
    let challenge = await kv.get(todayKey)
    
    if (!challenge) {
      console.log('No existing challenge found, generating new one')
      // Generate new challenge
      challenge = await generateDailyChallenge()
      
      // Store it
      await kv.set(todayKey, challenge)
      console.log('Generated and stored new daily challenge')
    } else {
      console.log('Found existing daily challenge')
    }
    
    return c.json({ success: true, challenge })
  } catch (error) {
    console.error('Error fetching daily challenge:', error)
    return c.json({ success: false, error: error.message }, 500)
  }
})

// Manually trigger daily challenge generation (for testing)
app.post('/make-server-e406d9b9/generate-daily-challenge', async (c) => {
  try {
    const challenge = await generateDailyChallenge()
    const todayKey = getTodayKey()
    
    await kv.set(todayKey, challenge)
    console.log('Manually generated daily challenge:', todayKey)
    
    return c.json({ success: true, challenge })
  } catch (error) {
    console.error('Error generating daily challenge:', error)
    return c.json({ success: false, error: error.message }, 500)
  }
})

// Save game result
app.post('/make-server-e406d9b9/game-result', async (c) => {
  try {
    const body = await c.req.json()
    const { userId, won, moves, score, time, isDailyChallenge } = body
    
    console.log('Saving game result:', { userId, won, moves, score, time, isDailyChallenge })
    
    const gameResult = {
      userId,
      won,
      moves,
      score,
      time,
      isDailyChallenge: isDailyChallenge || false,
      date: new Date().toISOString().split('T')[0],
      timestamp: new Date().toISOString()
    }
    
    // Store the game result
    const resultKey = `game_result_${userId}_${Date.now()}`
    await kv.set(resultKey, gameResult)
    
    // If it's a daily challenge, also store it separately for easy retrieval
    if (isDailyChallenge) {
      const dailyResultKey = `daily_result_${userId}_${gameResult.date}`
      await kv.set(dailyResultKey, gameResult)
    }
    
    console.log('Game result saved successfully')
    return c.json({ success: true })
  } catch (error) {
    console.error('Error saving game result:', error)
    return c.json({ success: false, error: error.message }, 500)
  }
})

// Get user's daily challenge results
app.get('/make-server-e406d9b9/daily-results/:userId', async (c) => {
  try {
    const userId = c.req.param('userId')
    const date = c.req.query('date') || new Date().toISOString().split('T')[0]
    
    const dailyResultKey = `daily_result_${userId}_${date}`
    const result = await kv.get(dailyResultKey)
    
    return c.json({ success: true, result })
  } catch (error) {
    console.error('Error fetching daily results:', error)
    return c.json({ success: false, error: error.message }, 500)
  }
})

// Get leaderboard for daily challenge
app.get('/make-server-e406d9b9/daily-leaderboard', async (c) => {
  try {
    const date = c.req.query('date') || new Date().toISOString().split('T')[0]
    
    // Get all daily results for the specified date
    const results = await kv.getByPrefix(`daily_result_`)
    
    // Filter by date and sort by score/time
    const sortedResults = results
      .filter(result => result.date === date && result.won)
      .sort((a, b) => {
        // Sort by score (descending), then by time (ascending), then by moves (ascending)
        if (b.score !== a.score) return b.score - a.score
        if (a.time !== b.time) return a.time - b.time
        return a.moves - b.moves
      })
      .slice(0, 100) // Top 100
    
    // Fetch user names for all entries
    const dailyLeaderboard = []
    for (let i = 0; i < sortedResults.length; i++) {
      const result = sortedResults[i]
      const name = await getUserDisplayName(result.userId)
      
      dailyLeaderboard.push({
        rank: i + 1,
        name,
        score: result.score,
        moves: result.moves,
        time: result.time,
        userId: result.userId
      })
    }
    
    return c.json({ success: true, leaderboard: dailyLeaderboard, date })
  } catch (error) {
    console.error('Error fetching daily leaderboard:', error)
    return c.json({ success: false, error: error.message }, 500)
  }
})

// Get user stats (matches Dashboard expectations)
app.get('/make-server-e406d9b9/player-stats/:userId', async (c) => {
  try {
    const userId = c.req.param('userId')
    
    // Get all game results for this user
    const allResults = await kv.getByPrefix(`game_result_${userId}_`)
    
    const totalGames = allResults.length
    const wonGames = allResults.filter(r => r.won)
    const dailyChallengeGames = allResults.filter(r => r.isDailyChallenge)
    const wonDailyChallenges = dailyChallengeGames.filter(r => r.won)
    
    const stats = {
      totalGames,
      gamesWon: wonGames.length,
      winRate: totalGames > 0 ? wonGames.length / totalGames : 0,
      dailyChallengesCompleted: wonDailyChallenges.length,
      bestTime: wonGames.length > 0 ? Math.min(...wonGames.map(g => g.time)) : 0,
      averageMoves: wonGames.length > 0 ? Math.round(wonGames.reduce((sum, g) => sum + g.moves, 0) / wonGames.length) : 0,
      totalScore: wonGames.reduce((sum, g) => sum + g.score, 0)
    }
    
    return c.json(stats)
  } catch (error) {
    console.error('Error fetching player stats:', error)
    return c.json({ success: false, error: error.message }, 500)
  }
})

// Helper function to get user display name
async function getUserDisplayName(userId: string): Promise<string> {
  try {
    const { data: { user }, error } = await supabase.auth.admin.getUserById(userId)
    if (error || !user) {
      console.log(`Could not fetch user details for ${userId}:`, error?.message)
      return `Player ${userId.slice(-6)}`
    }
    
    // Use name from user_metadata if available, otherwise use email
    const name = user.user_metadata?.name || user.email?.split('@')[0] || `Player ${userId.slice(-6)}`
    return name
  } catch (error) {
    console.log(`Error fetching user ${userId}:`, error)
    return `Player ${userId.slice(-6)}`
  }
}

// Get global leaderboard
app.get('/make-server-e406d9b9/leaderboard', async (c) => {
  try {
    // Get all game results
    const allResults = await kv.getByPrefix(`game_result_`)
    
    // Group by userId to calculate stats per user
    const userStats = new Map()
    
    for (const result of allResults) {
      const userId = result.userId
      if (!userStats.has(userId)) {
        userStats.set(userId, {
          userId,
          totalGames: 0,
          gamesWon: 0,
          totalScore: 0,
          bestTime: Infinity,
          totalMoves: 0,
          dailyChallengesWon: 0
        })
      }
      
      const stats = userStats.get(userId)
      stats.totalGames++
      
      if (result.won) {
        stats.gamesWon++
        stats.totalScore += result.score
        stats.bestTime = Math.min(stats.bestTime, result.time)
        stats.totalMoves += result.moves
        
        if (result.isDailyChallenge) {
          stats.dailyChallengesWon++
        }
      }
    }
    
    // Convert to array and calculate derived stats
    const userStatsArray = Array.from(userStats.values())
      .filter(stats => stats.gamesWon > 0) // Only users who have won at least one game
      .sort((a, b) => {
        // Sort by total score (descending), then by win rate, then by average moves
        const aAvgMoves = Math.round(a.totalMoves / a.gamesWon)
        const bAvgMoves = Math.round(b.totalMoves / b.gamesWon)
        const aWinRate = a.gamesWon / a.totalGames
        const bWinRate = b.gamesWon / b.totalGames
        
        if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore
        if (bWinRate !== aWinRate) return bWinRate - aWinRate
        return aAvgMoves - bAvgMoves
      })
    
    // Fetch user names for global leaderboard
    const globalLeaderboard = []
    for (let i = 0; i < Math.min(userStatsArray.length, 100); i++) {
      const stats = userStatsArray[i]
      const name = await getUserDisplayName(stats.userId)
      
      globalLeaderboard.push({
        rank: i + 1,
        name,
        score: stats.totalScore,
        gamesWon: stats.gamesWon,
        winRate: stats.gamesWon / stats.totalGames,
        averageMoves: Math.round(stats.totalMoves / stats.gamesWon),
        bestTime: stats.bestTime === Infinity ? 0 : stats.bestTime
      })
    }
    
    // Get today's daily challenge leaderboard
    const today = new Date().toISOString().split('T')[0]
    const dailyResults = await kv.getByPrefix(`daily_result_`)
    const sortedDailyResults = dailyResults
      .filter(result => result.date === today && result.won)
      .sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score
        if (a.time !== b.time) return a.time - b.time
        return a.moves - b.moves
      })
      .slice(0, 10)
    
    // Fetch user names for daily leaderboard
    const dailyLeaderboard = []
    for (let i = 0; i < sortedDailyResults.length; i++) {
      const result = sortedDailyResults[i]
      const name = await getUserDisplayName(result.userId)
      
      dailyLeaderboard.push({
        rank: i + 1,
        name,
        score: result.score,
        moves: result.moves,
        time: result.time,
        userId: result.userId,
        gamesWon: 1, // Daily challenge completion
        winRate: 1 // 100% for completing daily challenge
      })
    }
    
    return c.json({ 
      success: true, 
      global: globalLeaderboard,
      daily: dailyLeaderboard 
    })
  } catch (error) {
    console.error('Error fetching leaderboard:', error)
    return c.json({ success: false, error: error.message }, 500)
  }
})

// Get comprehensive user stats (enhanced version)
app.get('/make-server-e406d9b9/user-stats/:userId', async (c) => {
  try {
    const userId = c.req.param('userId')
    
    // Get all game results for this user
    const allResults = await kv.getByPrefix(`game_result_${userId}_`)
    
    const totalGames = allResults.length
    const wonGames = allResults.filter(r => r.won)
    const dailyChallengeGames = allResults.filter(r => r.isDailyChallenge)
    const wonDailyChallenges = dailyChallengeGames.filter(r => r.won)
    
    const stats = {
      totalGames,
      gamesWon: wonGames.length,
      winRate: totalGames > 0 ? (wonGames.length / totalGames * 100).toFixed(1) : '0.0',
      dailyChallengesPlayed: dailyChallengeGames.length,
      dailyChallengesWon: wonDailyChallenges.length,
      dailyWinRate: dailyChallengeGames.length > 0 ? (wonDailyChallenges.length / dailyChallengeGames.length * 100).toFixed(1) : '0.0',
      bestScore: wonGames.length > 0 ? Math.max(...wonGames.map(g => g.score)) : 0,
      fastestTime: wonGames.length > 0 ? Math.min(...wonGames.map(g => g.time)) : 0,
      averageMoves: wonGames.length > 0 ? Math.round(wonGames.reduce((sum, g) => sum + g.moves, 0) / wonGames.length) : 0,
      totalScore: wonGames.reduce((sum, g) => sum + g.score, 0)
    }
    
    return c.json({ success: true, stats })
  } catch (error) {
    console.error('Error fetching user stats:', error)
    return c.json({ success: false, error: error.message }, 500)
  }
})

// Get recent games for a user
app.get('/make-server-e406d9b9/recent-games/:userId', async (c) => {
  try {
    const userId = c.req.param('userId')
    const limit = parseInt(c.req.query('limit') || '10')
    
    // Get all game results for this user
    const allResults = await kv.getByPrefix(`game_result_${userId}_`)
    
    // Sort by timestamp (most recent first) and limit
    const recentGames = allResults
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, limit)
      .map(game => ({
        won: game.won,
        moves: game.moves,
        score: game.score,
        time: game.time,
        isDailyChallenge: game.isDailyChallenge,
        date: game.date,
        timestamp: game.timestamp
      }))
    
    return c.json({ success: true, games: recentGames })
  } catch (error) {
    console.error('Error fetching recent games:', error)
    return c.json({ success: false, error: error.message }, 500)
  }
})

// User signup endpoint
app.post('/make-server-e406d9b9/signup', async (c) => {
  try {
    const body = await c.req.json()
    const { email, password, name } = body
    
    console.log('Creating new user:', { email, name })
    
    // Create user using Supabase admin API
    const { data, error } = await supabase.auth.admin.createUser({
      email: email,
      password: password,
      user_metadata: { name: name || 'Player' },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true
    })
    
    if (error) {
      console.error('Error creating user:', error)
      return c.json({ success: false, error: error.message }, 400)
    }
    
    console.log('User created successfully:', data.user.email)
    return c.json({ 
      success: true, 
      user: {
        id: data.user.id,
        email: data.user.email,
        name: data.user.user_metadata?.name
      }
    })
  } catch (error) {
    console.error('Error in signup endpoint:', error)
    return c.json({ success: false, error: error.message }, 500)
  }
})

// Health check endpoint
app.get('/make-server-e406d9b9/health', (c) => {
  return c.json({ status: 'healthy', timestamp: new Date().toISOString() })
})

// Default route
app.get('/make-server-e406d9b9/', (c) => {
  return c.json({ message: 'Solitaire Game Server', version: '1.0.0' })
})

console.log('🚀 Solitaire server starting...')

serve(app.fetch)