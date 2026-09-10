import React, { useState, useEffect } from 'react';
import './styles/globals.css';
import { supabase } from './utils/supabase/client';
import { AuthComponent } from './components/AuthComponent';
import { SolitaireGame } from './components/SolitaireGame';
import { Dashboard } from './components/Dashboard';
import { Header } from './components/Header';
import { Settings, GameSettings } from './components/Settings';
import { TestDrag } from './components/TestDrag';
import { VictoryDialog } from './components/VictoryDialog';
import { Toaster } from 'sonner';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentView, setCurrentView] = useState('game'); // 'game', 'dashboard', 'challenges', 'settings'
  const [gameSettings, setGameSettings] = useState<GameSettings>({
    showTimer: true,
    autoMoveToFoundation: true
  });
  const [testVictoryOpen, setTestVictoryOpen] = useState(false);

  useEffect(() => {
    // Enhanced OAuth callback and session handling
    const handleAuthInit = async () => {
      console.log('🔍 Auth initialization started');
      console.log('Current URL:', window.location.href);
      console.log('URL Hash:', window.location.hash);
      console.log('URL Search:', window.location.search);
      
      const hash = window.location.hash;
      const search = window.location.search;
      
      // Check for OAuth callback in both hash and search params
      const hasHashTokens = hash && (hash.includes('access_token') || hash.includes('error'));
      const hasSearchTokens = search && (search.includes('access_token') || search.includes('error'));
      const isOAuthCallback = hasHashTokens || hasSearchTokens;
      
      if (isOAuthCallback) {
        console.log('🔐 OAuth callback detected');
        console.log('Hash:', hash.substring(0, 100));
        console.log('Search:', search.substring(0, 100));
        
        // Check for OAuth errors first
        const errorSource = hasHashTokens ? hash : search;
        if (errorSource.includes('error=')) {
          const errorMatch = errorSource.match(/error=([^&]+)/);
          const errorDescMatch = errorSource.match(/error_description=([^&]+)/);
          const error = errorMatch ? decodeURIComponent(errorMatch[1]) : 'Unknown error';
          const errorDesc = errorDescMatch ? decodeURIComponent(errorDescMatch[1]) : '';
          
          console.error('❌ OAuth error:', error, errorDesc);
          setLoading(false);
          return;
        }
        
        console.log('🔄 Starting OAuth session processing...');
        
        try {
          // First, let Supabase process any tokens in the URL
          console.log('📝 Calling auth.getSession() to process tokens...');
          const { data: { session: initialSession }, error: initialError } = await supabase.auth.getSession();
          
          if (initialError) {
            console.error('❌ Initial session error:', initialError);
          } else if (initialSession && initialSession.user) {
            console.log('✅ OAuth tokens processed successfully!');
            console.log('User:', initialSession.user.email);
            console.log('Provider:', initialSession.user.app_metadata?.provider);
            
            setUser(initialSession.user);
            setLoading(false);
            
            // Clean up URL after successful login
            window.history.replaceState(null, '', window.location.pathname);
            return;
          }
          
          // If no immediate session, try refreshing the session multiple times
          console.log('⏳ No immediate session, trying refresh attempts...');
          let attempts = 0;
          const maxAttempts = 8;
          
          while (attempts < maxAttempts) {
            attempts++;
            console.log(`🔄 OAuth refresh attempt ${attempts}/${maxAttempts}`);
            
            try {
              // Try refreshing the session
              const { data: { session }, error } = await supabase.auth.refreshSession();
              
              if (error) {
                console.error(`❌ Refresh error on attempt ${attempts}:`, error.message);
              } else if (session && session.user) {
                console.log('✅ OAuth session established via refresh!');
                console.log('User:', session.user.email);
                console.log('Provider:', session.user.app_metadata?.provider);
                
                setUser(session.user);
                setLoading(false);
                
                // Clean up URL after successful login
                window.history.replaceState(null, '', window.location.pathname);
                return;
              } else {
                console.log(`⏳ No session from refresh attempt ${attempts}`);
              }
            } catch (error) {
              console.error(`💥 Refresh failed on attempt ${attempts}:`, error);
            }
            
            // Wait with exponential backoff
            if (attempts < maxAttempts) {
              const delay = Math.min(attempts * 500, 3000); // 500ms, 1s, 1.5s, 2s, 2.5s, 3s, 3s, 3s
              console.log(`⏸️ Waiting ${delay}ms before next attempt...`);
              await new Promise(resolve => setTimeout(resolve, delay));
            }
          }
          
          console.log('❌ OAuth callback processing failed after all attempts');
          console.log('🔍 Final attempt: checking session one more time...');
          
          // One final session check
          const { data: { session: finalSession }, error: finalError } = await supabase.auth.getSession();
          if (finalSession && finalSession.user) {
            console.log('✅ Final session check successful!');
            setUser(finalSession.user);
            window.history.replaceState(null, '', window.location.pathname);
          } else {
            console.log('❌ Final session check failed:', finalError);
          }
          
        } catch (error) {
          console.error('💥 OAuth processing completely failed:', error);
        } finally {
          setLoading(false);
        }
        
        return; // Exit early for OAuth callback
      }
      
      // Regular session check for non-OAuth cases
      try {
        console.log('🔍 Checking existing session...');
        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (error) {
          console.error('❌ Session check error:', error);
        } else if (session && session.user) {
          console.log('✅ Existing session found:', session.user.email);
          setUser(session.user);
        } else {
          console.log('ℹ️ No existing session found');
        }
      } catch (error) {
        console.error('💥 Failed to check session:', error);
      } finally {
        setLoading(false);
      }
    };

    handleAuthInit();

    // Listen for auth changes (including OAuth callbacks)  
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        console.log('🔔 Auth state change event:', event);
        console.log('Session data:', session ? {
          email: session.user.email,
          provider: session.user.app_metadata?.provider,
          expires_at: session.expires_at
        } : 'No session');
        
        if (event === 'SIGNED_IN') {
          console.log('✅ SIGNED_IN event - User authenticated:', session?.user?.email);
          console.log('Provider info:', session?.user?.app_metadata);
          setUser(session.user);
          setLoading(false);
          
          // Clear URL hash/search after successful OAuth login
          const hasOAuthTokens = (window.location.hash && window.location.hash.includes('access_token')) ||
                                 (window.location.search && window.location.search.includes('access_token'));
          
          if (hasOAuthTokens) {
            console.log('🧹 Cleaning up OAuth URL tokens');
            window.history.replaceState(null, '', window.location.pathname);
          }
        } else if (event === 'SIGNED_OUT') {
          console.log('👋 SIGNED_OUT event');
          setUser(null);
          setLoading(false);
        } else if (event === 'TOKEN_REFRESHED') {
          console.log('🔄 TOKEN_REFRESHED event:', session?.user?.email);
          setUser(session?.user || null);
        } else if (event === 'INITIAL_SESSION') {
          console.log('🏁 INITIAL_SESSION event:', session ? session.user.email : 'No session');
          // Only set user from INITIAL_SESSION if we haven't already processed OAuth
          const isOAuthCallback = (window.location.hash && window.location.hash.includes('access_token')) ||
                                 (window.location.search && window.location.search.includes('access_token'));
          
          if (!isOAuthCallback) {
            setUser(session?.user || null);
            setLoading(false);
          } else {
            console.log('⏭️ Skipping INITIAL_SESSION during OAuth callback processing');
          }
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  // Load game settings from localStorage on app start
  useEffect(() => {
    const savedSettings = localStorage.getItem('solitaire-settings');
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings);
        setGameSettings(prev => ({ ...prev, ...parsed }));
      } catch (error) {
        console.error('Failed to parse saved settings:', error);
      }
    }
  }, []);

  const handleSettingsChange = (newSettings: GameSettings) => {
    setGameSettings(newSettings);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#232323] flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <AuthComponent />;
  }

  // Temporary test mode
  const showTest = false;

  if (showTest) {
    return (
      <div className="min-h-screen bg-[#232323] text-white">
        <TestDrag />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#232323]">
      <Toaster theme="dark" />
      <Header 
        user={user} 
        currentView={currentView} 
        setCurrentView={setCurrentView}
        onSignOut={async () => {
          await supabase.auth.signOut();
          setUser(null);
        }}
      />
      
      {currentView === 'game' && (
        <SolitaireGame 
          user={user} 
          gameSettings={gameSettings} 
          onViewDashboard={() => setCurrentView('dashboard')}
        />
      )}
      {currentView === 'dashboard' && <Dashboard user={user} />}
      {currentView === 'challenges' && (
        <SolitaireGame 
          user={user} 
          isDailyChallenge={true} 
          gameSettings={gameSettings}
          onViewDashboard={() => setCurrentView('dashboard')}
        />
      )}
      {currentView === 'settings' && <Settings onSettingsChange={handleSettingsChange} />}

      {/* Test Victory Dialog */}
      <VictoryDialog
        isOpen={testVictoryOpen}
        gameStats={{
          moves: 125,
          score: 1250,
          time: 342,
          isDailyChallenge: false
        }}
        onNewGame={() => setTestVictoryOpen(false)}
        onViewDashboard={() => {
          setTestVictoryOpen(false);
          setCurrentView('dashboard');
        }}
      />
    </div>
  );
}

export default App;