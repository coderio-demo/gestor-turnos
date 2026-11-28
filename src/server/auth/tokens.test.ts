import { describe, expect, it } from 'vitest';
import { createTokenSigner } from './tokens';

const key = Buffer.alloc(32, 7);

describe('token signer', () => {
  it('round-trips a payload', () => {
    const signer = createTokenSigner(key);
    const token = signer.sign({ sid: 's-1', exp: 2000 });
    expect(signer.verify(token, 1000)).toEqual({ sid: 's-1', exp: 2000 });
  });

  it('rejects expired tokens', () => {
    const signer = createTokenSigner(key);
    expect(signer.verify(signer.sign({ sid: 's-1', exp: 2000 }), 2000)).toBeNull();
  });

  it('rejects tampered payloads and tokens signed with another key', () => {
    const signer = createTokenSigner(key);
    const [, signature] = signer.sign({ sid: 's-1', exp: 2000 }).split('.');
    const forged = Buffer.from(JSON.stringify({ sid: 's-2', exp: 9999 })).toString('base64url');
    expect(signer.verify(`${forged}.${signature}`, 1000)).toBeNull();
    const foreign = createTokenSigner(Buffer.alloc(32, 1)).sign({ sid: 's-1', exp: 2000 });
    expect(signer.verify(foreign, 1000)).toBeNull();
  });
});
