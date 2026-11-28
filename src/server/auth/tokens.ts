import { createHmac, timingSafeEqual } from 'node:crypto';

export interface TokenPayload {
  sid: string;
  exp: number;
}

export interface TokenSigner {
  sign(payload: TokenPayload): string;
  verify(token: string, now: number): TokenPayload | null;
}

function mac(key: Buffer, body: string): Buffer {
  return createHmac('sha256', key).update(body).digest();
}

export function createTokenSigner(key: Buffer): TokenSigner {
  return {
    sign(payload) {
      const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
      return `${body}.${mac(key, body).toString('base64url')}`;
    },
    verify(token, now) {
      const [body, signature] = token.split('.');
      if (!body || !signature) return null;
      const expected = mac(key, body);
      const received = Buffer.from(signature, 'base64url');
      if (received.length !== expected.length || !timingSafeEqual(received, expected)) return null;
      try {
        const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as TokenPayload;
        if (typeof payload.sid !== 'string' || typeof payload.exp !== 'number') return null;
        return payload.exp > now ? payload : null;
      } catch {
        return null;
      }
    },
  };
}
