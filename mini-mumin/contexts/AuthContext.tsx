'use client'
import { createContext, useContext, useEffect, useState } from 'react';
import { 
    User,
    GoogleAuthProvider,
    signInWithPopup,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut,
    UserCredential,
    getIdToken
} from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { setCookie } from '@/Functions/cookies/cookieAbstractions';

interface AuthContextType {
    user: User | null;
    loading: boolean;
    signInWithGoogle: () => Promise<UserCredential>;
    signInWithEmail: (email: string, password: string) => Promise<void>;
    signUpWithEmail: (email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged(async (user) => {
            setUser(user);
            setLoading(false);

            // If user just signed up, store their data
            if (user) {
                setCookie('token', user.uid);
                const token = await getIdToken(user);
                setCookie("sessionToken", token);
                try {
                    const response = await fetch('/api/user-data', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({
                            userId: user.uid
                        })
                    });

                    if (!response.ok) {
                        console.error('Failed to store user data');
                    }
                } catch (error) {
                    console.error('Error storing user data:', error);
                }
            }
        });

        return unsubscribe;
    }, []);

    const signInWithGoogle = async () => {
        try {
            const provider = new GoogleAuthProvider();
            const result = await signInWithPopup(auth, provider);
            console.log("Google sign in successful:", result.user.uid);

            // Create user in Cosmos DB if they don't exist
            console.log("Attempting to create/update user in Cosmos DB...");
            const response = await fetch('/api/user-data', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    userId: result.user.uid,
                    email: result.user.email,
                    role: result.user.email === 'affan.bb7@gmail.com' || result.user.email === 'affan@gmail.com' ? 'admin' : 'user'
                })
            });

            const data = await response.json();
            console.log("Cosmos DB response:", data);

            if (!response.ok) {
                console.error('Failed to store user data in Cosmos DB:', data);
            }

            return result;
        } catch (error) {
            console.error('Error in signInWithGoogle:', error);
            throw error;
        }
    };

    const signInWithEmail = async (email: string, password: string) => {
        try {
            await signInWithEmailAndPassword(auth, email, password);
        } catch (error) {
            console.error('Error signing in with email:', error);
            throw error;
        }
    };

    const signUpWithEmail = async (email: string, password: string) => {
        try {
            console.log("Starting email signup process...");
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            console.log("Firebase user created:", userCredential.user.uid);
            
            // Create user in Cosmos DB
            console.log("Attempting to create user in Cosmos DB...");
            const response = await fetch('/api/user-data', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    userId: userCredential.user.uid,
                    email: email,
                    role: email === 'affan.bb7@gmail.com' ? 'admin' : email === 'affan@gmail.com' ? 'admin' : 'user'
                })
            });

            const data = await response.json();
            console.log("Cosmos DB response:", data);

            if (!response.ok) {
                console.error('Failed to store user data in Cosmos DB:', data);
            }
        } catch (error) {
            console.error('Error in signUpWithEmail:', error);
            throw error;
        }
    };

    const logout = async () => {
        try {
            await signOut(auth);
        } catch (error) {
            console.error('Error signing out:', error);
            throw error;
        }
    };

    return (
        <AuthContext.Provider value={{
            user,
            loading,
            signInWithGoogle,
            signInWithEmail,
            signUpWithEmail,
            logout
        }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
} 