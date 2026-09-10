import React, { useState } from "react";
import { supabase } from "../utils/supabase/client";
import {
  projectId,
  publicAnonKey,
} from "../utils/supabase/info";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "./ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "./ui/tabs";

import { PixelCardArt } from "./PixelCardArt";

export function AuthComponent() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      console.log("🔨 Starting user registration:", {
        email,
        name,
      });

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-e406d9b9/signup`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({ email, password, name }),
        },
      );

      console.log(
        "📋 Signup response status:",
        response.status,
      );
      console.log(
        "📋 Signup response headers:",
        Object.fromEntries(response.headers.entries()),
      );

      // Check if response is JSON
      const contentType = response.headers.get("content-type");
      let data;

      if (
        contentType &&
        contentType.includes("application/json")
      ) {
        data = await response.json();
        console.log("📄 Signup response data:", data);
      } else {
        // Handle non-JSON responses (like HTML error pages)
        const text = await response.text();
        console.error(
          "❌ Non-JSON response received:",
          text.substring(0, 200),
        );
        throw new Error(
          `Server returned non-JSON response. Status: ${response.status}`,
        );
      }

      if (!response.ok) {
        throw new Error(
          data.error ||
            `Registration failed with status ${response.status}`,
        );
      }

      console.log(
        "✅ User registration successful, attempting sign in...",
      );

      // After successful signup, sign in the user
      const { error: signInError } =
        await supabase.auth.signInWithPassword({
          email,
          password,
        });

      if (signInError) {
        console.error(
          "❌ Sign in error after registration:",
          signInError,
        );
        throw new Error(
          `Registration successful, but sign in failed: ${signInError.message}`,
        );
      }

      console.log("✅ User signed in successfully!");
    } catch (err) {
      console.error("💥 Registration error:", err);
      setError(
        err.message || "Registration failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        throw new Error(error.message);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError("");

    try {
      console.log("🚀 Starting Google OAuth...");
      console.log("Current URL:", window.location.href);
      console.log(
        "Redirect URL will be:",
        window.location.origin,
      );

      const { data, error } =
        await supabase.auth.signInWithOAuth({
          provider: "google",
          options: {
            redirectTo: window.location.origin,
            queryParams: {
              access_type: "offline",
              prompt: "consent",
            },
          },
        });

      if (error) {
        console.error("❌ OAuth initialization error:", error);
        console.error("Error details:", {
          message: error.message,
          status: error.status,
          code: error.__isAuthError,
        });
        throw new Error(error.message);
      }

      console.log("✅ OAuth initiated successfully!");
      console.log("OAuth data:", data);
      console.log("Should redirect to:", data?.url);

      // Don't set loading to false here since we're redirecting to Google
    } catch (err) {
      console.error("💥 OAuth completely failed:", err);
      setError(`OAuth failed: ${err.message}`);
      setLoading(false);
    }
  };

  return (
    <div className="auth-layout">
      <section className="auth-story">
        <span className="auth-kicker">♠ Balitaire</span>
        <h1>A classic hand.<br /><span>A fresh shuffle.</span></h1>
        <p>Settle in. Stack the suits. Find your rhythm.<br />Your next great game starts with one card.</p>
        <div className="auth-deck" aria-hidden="true"><div><PixelCardArt faceUp={false} /></div><div><PixelCardArt suit="hearts" rank="K" /></div><div><PixelCardArt suit="spades" rank="A" /></div></div>
        <span className="pixel-eyebrow">CLASSIC SOLITAIRE · DAILY CHALLENGES</span>
      </section>
      <div className="auth-form">
        <Card className="bg-white/10 backdrop-blur-sm border-white/20">
          <CardHeader>
            <CardTitle className="text-center text-white">
              Take a seat.
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="signin" className="w-full">
              <TabsList className="grid w-full grid-cols-2 bg-white/20">
                <TabsTrigger
                  value="signin"
                  className="text-white data-[state=active]:bg-white data-[state=active]:text-black"
                >
                  Sign In
                </TabsTrigger>
                <TabsTrigger
                  value="signup"
                  className="text-white data-[state=active]:bg-white data-[state=active]:text-black"
                >
                  Sign Up
                </TabsTrigger>
              </TabsList>

              <TabsContent value="signin" className="space-y-4">
                <form
                  onSubmit={handleSignIn}
                  className="space-y-4"
                >
                  <Input
                    type="email"
                    placeholder="Email"
                    aria-label="Email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="bg-white/10 border-white/30 text-white placeholder:text-gray-300"
                  />
                  <Input
                    type="password"
                    placeholder="Password"
                    aria-label="Password"
                    value={password}
                    onChange={(e) =>
                      setPassword(e.target.value)
                    }
                    required
                    className="bg-white/10 border-white/30 text-white placeholder:text-gray-300"
                  />
                  <Button
                    type="submit"
                    className="w-full bg-red-600 hover:bg-red-700"
                    disabled={loading}
                  >
                    {loading ? "Signing In..." : "Sign In"}
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="signup" className="space-y-4">
                <form
                  onSubmit={handleSignUp}
                  className="space-y-4"
                >
                  <Input
                    type="text"
                    placeholder="Display Name"
                    aria-label="Display name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="bg-white/10 border-white/30 text-white placeholder:text-gray-300"
                  />
                  <Input
                    type="email"
                    placeholder="Email"
                    aria-label="Email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="bg-white/10 border-white/30 text-white placeholder:text-gray-300"
                  />
                  <Input
                    type="password"
                    placeholder="Password"
                    aria-label="Password"
                    value={password}
                    onChange={(e) =>
                      setPassword(e.target.value)
                    }
                    required
                    className="bg-white/10 border-white/30 text-white placeholder:text-gray-300"
                  />
                  <Button
                    type="submit"
                    className="w-full bg-red-600 hover:bg-red-700"
                    disabled={loading}
                  >
                    {loading
                      ? "Creating Account..."
                      : "Sign Up"}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>

            {/* Google OAuth temporarily disabled - requires proper setup in Supabase */}
            {true && (
              <div className="mt-4">
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-white/30" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-[#232323] px-2 text-gray-300">
                      Or continue with
                    </span>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full mt-4 bg-white/10 border-white/30 text-white hover:bg-white/20"
                  onClick={handleGoogleSignIn}
                  disabled={loading}
                >
                  <svg
                    className="w-4 h-4 mr-2"
                    viewBox="0 0 24 24"
                  >
                    <path
                      fill="currentColor"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="currentColor"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                  Continue with Google
                </Button>
              </div>
            )}

            {error && (
              <div className="mt-4 p-3 bg-red-500/20 border border-red-500/50 text-red-200 rounded">
                {error}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}