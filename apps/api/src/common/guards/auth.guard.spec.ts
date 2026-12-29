import type { ExecutionContext } from '@nestjs/common';
import { UnauthorizedException } from '@nestjs/common';
import type { PrismaService } from '../../prisma/prisma.service.js';
import { AuthGuard, SESSION_COOKIE } from './auth.guard.js';
import { formatSessionValue, parseSessionValue } from './session-value.js';

function createGuard(storedVersion: number | null): AuthGuard {
  const findUnique = () => Promise.resolve(storedVersion === null ? null : { sessionVersion: storedVersion });
  return new AuthGuard({ user: { findUnique } } as unknown as PrismaService);
}

function createContext(cookieValue: string | false | undefined) {
  const request: { signedCookies: Record<string, string | false | undefined>; userId?: string } = {
    signedCookies: { [SESSION_COOKIE]: cookieValue },
  };
  const context = { switchToHttp: () => ({ getRequest: () => request }) } as unknown as ExecutionContext;
  return { request, context };
}

describe('세션 쿠키 값', () => {
  it('계정 ID와 번호를 합치고 다시 나눈다', () => {
    const value = formatSessionValue({ userId: 'user-a', sessionVersion: 3 });

    expect(parseSessionValue(value)).toEqual({ userId: 'user-a', sessionVersion: 3 });
  });

  it('번호가 없는 옛 형식과 서명 실패 값은 거절한다', () => {
    expect(parseSessionValue('user-a')).toBeNull();
    expect(parseSessionValue('user-a.')).toBeNull();
    expect(parseSessionValue(false)).toBeNull();
    expect(parseSessionValue(undefined)).toBeNull();
  });
});

describe('AuthGuard', () => {
  it('번호가 DB와 같으면 통과시키고 계정 ID를 실어준다', async () => {
    const { request, context } = createContext('user-a.2');

    await expect(createGuard(2).canActivate(context)).resolves.toBe(true);
    expect(request.userId).toBe('user-a');
  });

  it('로그아웃으로 번호가 올라간 뒤의 옛 쿠키는 거절한다', async () => {
    const { context } = createContext('user-a.2');

    await expect(createGuard(3).canActivate(context)).rejects.toThrow(UnauthorizedException);
  });

  it('계정이 없으면 거절한다', async () => {
    const { context } = createContext('user-a.0');

    await expect(createGuard(null).canActivate(context)).rejects.toThrow(UnauthorizedException);
  });

  it('쿠키가 없으면 거절한다', async () => {
    const { context } = createContext(undefined);

    await expect(createGuard(0).canActivate(context)).rejects.toThrow(UnauthorizedException);
  });
});
