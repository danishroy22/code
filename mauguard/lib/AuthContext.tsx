import React, { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "./supabase";
import { Session } from "@supabase/supabase-js";

console.log("📦 AuthContext module loaded");

type AuthContextType = {
  session: Session | null;
  user: any;
  loading: boolean;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  console.log("🏗️ AuthProvider component rendering");
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  console.log("📊 AuthProvider state - loading:", loading, "user:", user?.id || "null");

  useEffect(() => {
    console.log("🔐 AuthContext: useEffect triggered");
    
    let timeoutId: any;
    
    // Initialize auth state
    const initializeAuth = async () => {
      console.log("🔐 AuthContext: Starting initializeAuth...");
      try {
        console.log("🔐 AuthContext: Calling getSession...");
        
        // Add a timeout promise
        const timeoutPromise = new Promise((_, reject) => {
          timeoutId = setTimeout(() => {
            reject(new Error("getSession timeout after 3s"));
          }, 3000);
        });
        
        // Race between getSession and timeout
        const result = await Promise.race([
          supabase.auth.getSession(),
          timeoutPromise
        ]) as any;
        
        clearTimeout(timeoutId);
        
        const { data: { session: currentSession }, error } = result;
        
        if (error) {
          console.error("🔐 AuthContext: getSession error:", error);
        }
        
        console.log("🔐 AuthContext: Initial session check - user:", currentSession?.user?.id || "NO USER");
        console.log("🔐 AuthContext: User email:", currentSession?.user?.email);
        setSession(currentSession);
        setUser(currentSession?.user || null);
      } catch (error) {
        console.error("🔐 AuthContext: Error initializing auth:", error);
        // On error or timeout, assume no session
        setSession(null);
        setUser(null);
      } finally {
        console.log("🔐 AuthContext: Setting loading to false");
        setLoading(false);
      }
    };

    initializeAuth();

    // Listen for auth changes
    console.log("🔐 AuthContext: Setting up onAuthStateChange listener...");
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        console.log("🔐 AuthContext: Auth state changed - event:", _event);
        console.log("🔐 AuthContext: User:", session?.user?.id || "NO USER");
        setSession(session);
        setUser(session?.user || null);
        setLoading(false);
      }
    );

    return () => {
      console.log("🔐 AuthContext: Cleaning up");
      if (timeoutId) clearTimeout(timeoutId);
      subscription?.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    try {
      await supabase.auth.signOut();
      setSession(null);
      setUser(null);
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        loading,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    // Return a default context instead of throwing
    return {
      session: null,
      user: null,
      loading: true,
      signOut: async () => {},
    };
  }
  return context;
}
