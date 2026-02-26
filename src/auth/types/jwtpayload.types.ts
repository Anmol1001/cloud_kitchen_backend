import { Request } from 'express';

export interface JwtPayload {
  id: string;
  email: string;
  sub: string;
}

export interface AuthRequest extends Request {
  user: {
    id: string;
    email: string;
  };
}

export interface ProfileResponse {
  message: string;
  user: {
    id: string;
    email: string;
  };
}
