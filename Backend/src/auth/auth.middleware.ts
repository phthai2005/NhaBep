import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthJwtPayload {
  sub: string;
  email: string;
  handle: string;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthJwtPayload;
}

export function getJwtSecret(): string {
  return process.env.JWT_SECRET || 'bepnha-dev-secret-change-me';
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return null;
  }
  const token = header.slice('Bearer '.length).trim();
  return token.length > 0 ? token : null;
}

export function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ message: 'Vui lòng đăng nhập để tiếp tục' });
    return;
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret()) as AuthJwtPayload;
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ message: 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn' });
  }
}

export function optionalAuth(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): void {
  const token = extractBearerToken(req);
  if (!token) {
    next();
    return;
  }

  try {
    req.user = jwt.verify(token, getJwtSecret()) as AuthJwtPayload;
  } catch {
    // Ignore invalid optional token
  }
  next();
}
