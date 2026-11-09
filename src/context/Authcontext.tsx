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
export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) throw new Error("useAuth must be used inside <AuthProvider>");
    return context;
}