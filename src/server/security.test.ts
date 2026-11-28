import { describe, expect, it, vi } from 'vitest';
import { BODY_LIMIT, buildCorsOptions, parseAllowedOrigins, securityHeaders } from './security';

describe('parseAllowedOrigins', () => {
  it('splits a comma list and trims spaces and trailing slashes', () => {
    expect(parseAllowedOrigins(' https://a.example/ , https://b.example ')).toEqual([
      'https://a.example',
      'https://b.example',
    ]);
  });

  it('allows only local dev origins when unset outside production', () => {
    expect(parseAllowedOrigins(undefined, 'development')).toContain('http://localhost:5173');
  });

  it('allows no cross-site origins when unset in production', () => {
    expect(parseAllowedOrigins('', 'production')).toEqual([]);
  });
});

describe('buildCorsOptions', () => {
  const check = (allowed: string[], origin: string | undefined) => {
    const cb = vi.fn();
    (buildCorsOptions(allowed).origin as any)(origin, cb);
    return cb.mock.calls[0][1];
  };

  it('allows a listed origin', () => expect(check(['https://a.example'], 'https://a.example')).toBe(true));
  it('blocks an unlisted origin', () => expect(check(['https://a.example'], 'https://evil.example')).toBe(false));
  it('allows requests with no Origin header', () => expect(check([], undefined)).toBe(true));
});

describe('securityHeaders', () => {
  it('sets the headers and calls next', () => {
    const headers: Record<string, string> = {};
    const res: any = { setHeader: (k: string, v: string) => (headers[k] = v), removeHeader: vi.fn() };
    const next = vi.fn();
    securityHeaders({} as any, res, next);
    expect(headers['X-Content-Type-Options']).toBe('nosniff');
    expect(headers['X-Frame-Options']).toBe('DENY');
    expect(next).toHaveBeenCalled();
  });
});

describe('body limit', () => {
  it('is 1mb', () => expect(BODY_LIMIT).toBe('1mb'));
});
