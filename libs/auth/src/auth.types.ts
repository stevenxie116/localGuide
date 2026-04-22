export type AuthRole = 'user' | 'escort' | 'operator' | 'admin';

export interface AuthUser {
  userId: string;
  role: AuthRole;
}

export interface JwtPayload extends AuthUser {
  iat: number;
  exp: number;
}
