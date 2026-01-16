export type AuthConfig = {
    baseUrl: string;
    tokenStorageKey?: string;
}

export type RegisterRequest = {
    email: string;
    password: string;
    name: string;
}

export type LoginRequest = {
    email: string;
    password: string;
}

export type AuthResponse = {
    token: string;
    token_type: string;
}

export type ErrorResponse = {
    error: string;
}

export type ProtectedResponse = {
    message: string;
    user_id: string;
    email: string;
}

export type TokenClaims = {
    // User ID
    sub: string;
    // Email
    email: string;
    // Expiration timestamp
    exp: number;
    // Issued at timestamp
    iat: number;
}