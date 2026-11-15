// Based on: TDS200 H26 lecture code, sessions 8-12 (context/AuthContext.tsx): onAuthStateChanged listener
//   with user + loading state, unsubscribe in the effect cleanup.
// Extended by me: signIn/signUp/signOut/signInWithGoogle in the context value.
// Sources:
//   - Firebase, Get the currently signed-in user (onAuthStateChanged): https://firebase.google.com/docs/auth/web/manage-users
//   - React, createContext / useContext: https://react.dev/reference/react/createContext
//   - Kent C. Dodds, "How to use React Context effectively" (hook throws outside its Provider):
//     https://kentcdodds.com/blog/how-to-use-react-context-effectively

import { loginUser, loginWithGoogle, logoutUser, registerUser } from "@/api/authApi";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged, User } from "firebase/auth";
import { createContext, ReactNode, useContext, useEffect, useState } from "react";

interface AuthContextValue {
    user: User | null;
    /** true until Firebase has restored the saved session on startup */
    isLoading: boolean;
    signIn: (email: string, password: string) => Promise<void>;
    signUp: (email: string, password: string, displayName: string) => Promise<void>;
    signOut: () => Promise<void>;
    signInWithGoogle: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // Based on TDS200 lecture context/AuthContext.tsx (sessions 8-12)
    useEffect(() => {
        // Firebase calls this once with the restored session, then on every login/logout.
        const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
            setUser(firebaseUser);
            setIsLoading(false);
        });
        return unsubscribe; // stop listening when the provider unmounts
    }, []);

    const value: AuthContextValue = {
        user,
        isLoading,
        signIn: async (email, password) => {
            await loginUser(email, password);
        },
        signUp: async (email, password, displayName) => {
            await registerUser(email, password, displayName);
        },
        signInWithGoogle: async () => {
            await loginWithGoogle();
        },
        signOut: logoutUser,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/** Hook for screens. Throws if used outside the provider, which catches wiring mistakes early. */
// Source: https://kentcdodds.com/blog/how-to-use-react-context-effectively
export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) throw new Error("useAuth must be used inside <AuthProvider>");
    return context;
}