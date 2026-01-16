import {AuthConfig, AuthResponse, ErrorResponse, LoginRequest, ProtectedResponse, RegisterRequest, TokenClaims} from "./types.ts";

/**
 * Authentication client class for interacting with Rust/Actix backend
 */
export class AuthClient {
    private config: Required<AuthConfig>;

    constructor(config: AuthConfig) {
        this.config = {
            baseUrl: config.baseUrl,
            tokenStorageKey: config.tokenStorageKey || 'auth_token',
        };
    }

    /**
     * Register a new user
     */
    async register(data: RegisterRequest): Promise<AuthResponse> {
        try {
            const response = await fetch(`${this.config.baseUrl}/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data),
            });

            if (!response.ok) {
                const error: ErrorResponse = await response.json();
                throw new Error(error.error || 'Registration failed');
            }

            const authResponse: AuthResponse = await response.json();
            this.setToken(authResponse.token);
            return authResponse;
        } catch (error) {
            console.error('Registration error:', error);
            throw error;
        }
    }

    /**
     * Login with email and password
     */
    async login(credentials: LoginRequest): Promise<AuthResponse> {
        try {
            const response = await fetch(`${this.config.baseUrl}/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(credentials),
            });

            if (!response.ok) {
                const error: ErrorResponse = await response.json();
                throw new Error(error.error || 'Login failed');
            }

            const authResponse: AuthResponse = await response.json();
            this.setToken(authResponse.token);
            return authResponse;
        } catch (error) {
            console.error('Login error:', error);
            throw error;
        }
    }

    /**
     * Logout by removing the stored token
     */
    logout(): void {
        this.removeToken();
    }

    /**
     * Make an authenticated request to a protected endpoint
     */
    async authenticatedRequest<T = any>(
        endpoint: string,
        options: RequestInit = {}
    ): Promise<T> {
        const token = this.getToken();

        if (!token) {
            throw new Error('No authentication token found');
        }

        if (this.isTokenExpired(token)) {
            this.removeToken();
            throw new Error('Token has expired');
        }

        try {
            const response = await fetch(`${this.config.baseUrl}${endpoint}`, {
                ...options,
                headers: {
                    ...options.headers,
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });

            if (response.status === 401) {
                this.removeToken();
                throw new Error('Unauthorized - please login again');
            }

            if (!response.ok) {
                const error: ErrorResponse = await response.json();
                throw new Error(error.error || 'Request failed');
            }

            return await response.json();
        } catch (error) {
            console.error('Authenticated request error:', error);
            throw error;
        }
    }

    /**
     * Get data from a protected endpoint
     */
    async getProtected(): Promise<ProtectedResponse> {
        return this.authenticatedRequest<ProtectedResponse>('/api/protected');
    }

    /**
     * Check if user is authenticated
     */
    isAuthenticated(): boolean {
        const token = this.getToken();
        if (!token) return false;
        return !this.isTokenExpired(token);
    }

    /**
     * Get the current user's claims from the token
     */
    getCurrentUser(): TokenClaims | null {
        const token = this.getToken();
        if (!token) return null;

        try {
            return this.decodeToken(token);
        } catch (error) {
            console.error('Error decoding token:', error);
            return null;
        }
    }

    /**
     * Store token in localStorage
     */
    private setToken(token: string): void {
        localStorage.setItem(this.config.tokenStorageKey, token);
    }

    /**
     * Retrieve token from localStorage
     */
    private getToken(): string | null {
        return localStorage.getItem(this.config.tokenStorageKey);
    }

    /**
     * Remove token from localStorage
     */
    private removeToken(): void {
        localStorage.removeItem(this.config.tokenStorageKey);
    }

    /**
     * Decode JWT token to extract claims
     */
    private decodeToken(token: string): TokenClaims {
        const parts = token.split('.');
        if (parts.length !== 3) {
            throw new Error('Invalid token format');
        }

        const payload = parts[1];
        const decoded = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
        return JSON.parse(decoded);
    }

    /**
     * Check if token is expired
     */
    private isTokenExpired(token: string): boolean {
        try {
            const claims = this.decodeToken(token);
            const currentTime = Math.floor(Date.now() / 1000);
            return claims.exp < currentTime;
        } catch (error) {
            return true;
        }
    }

    /**
     * Get time until token expires (in seconds)
     */
    getTokenExpiryTime(): number | null {
        const token = this.getToken();
        if (!token) return null;

        try {
            const claims = this.decodeToken(token);
            const currentTime = Math.floor(Date.now() / 1000);
            return Math.max(0, claims.exp - currentTime);
        } catch (error) {
            return null;
        }
    }
}