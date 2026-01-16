import React, { createContext, useContext, useState, useEffect } from 'react';
import { AuthClient } from '../ts/auth';

interface AuthContextType {
    isAuthenticated: boolean;
    user: { email: string; userId: string } | null;
    login: (email: string, password: string) => Promise<void>;
    register: (email: string, password: string, name: string) => Promise<void>;
    logout: () => void;
    loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const authClient = new AuthClient({
    baseUrl: "/api/auth"
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [user, setUser] = useState<{ email: string; userId: string } | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check authentication on mount
        const checkAuth = () => {
            const authenticated = authClient.isAuthenticated();
            setIsAuthenticated(authenticated);

            if (authenticated) {
                const currentUser = authClient.getCurrentUser();
                if (currentUser) {
                    setUser({
                        email: currentUser.email,
                        userId: currentUser.sub
                    });
                }
            }
            setLoading(false);
        };

        checkAuth();
    }, []);

    const login = async (email: string, password: string) => {
        try {
            await authClient.login({ email, password });
            const currentUser = authClient.getCurrentUser();

            setIsAuthenticated(true);
            setUser({
                email: currentUser!.email,
                userId: currentUser!.sub
            });
        } catch (error) {
            throw error;
        }
    };

    const register = async (email: string, password: string, name: string) => {
        try {
            await authClient.register({ email, password, name });
            const currentUser = authClient.getCurrentUser();

            setIsAuthenticated(true);
            setUser({
                email: currentUser!.email,
                userId: currentUser!.sub
            });
        } catch (error) {
            throw error;
        }
    };

    const logout = () => {
        authClient.logout();
        setIsAuthenticated(false);
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ isAuthenticated, user, login, register, logout, loading }}>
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