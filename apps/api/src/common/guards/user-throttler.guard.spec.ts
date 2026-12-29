import { createHmac } from 'node:crypto';
import { Controller, Get } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { ThrottlerModule } from '@nestjs/throttler';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { SESSION_COOKIE } from './auth.guard.js';
import { createRateLimits } from './rate-limits.js';
import { formatSessionValue } from './session-value.js';
import { TRUSTED_PROXY_HOPS, UserThrottlerGuard } from './user-throttler.guard.js';

const COOKIE_SECRET = 'throttler-test-secret';
const REQUEST_LIMIT = 2;
const IP_REQUEST_LIMIT = 5;

@Controller('ping')
class PingController {
  @Get()
  ping(): string {
    return 'pong';
  }

  @Get('other')
  other(): string {
    return 'pong';
  }
}

function sessionCookie(userId: string): string {
  const value = formatSessionValue({ userId, sessionVersion: 0 });
  const signature = createHmac('sha256', COOKIE_SECRET).update(value).digest('base64').replace(/=+$/, '');
  return `${SESSION_COOKIE}=${encodeURIComponent(`s:${value}.${signature}`)}`;
}

describe('UserThrottlerGuard', () => {
  let app: NestExpressApplication;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [ThrottlerModule.forRoot(createRateLimits(REQUEST_LIMIT, IP_REQUEST_LIMIT))],
      controllers: [PingController],
      providers: [{ provide: APP_GUARD, useClass: UserThrottlerGuard }],
    }).compile();

    app = moduleRef.createNestApplication<NestExpressApplication>();
    app.set('trust proxy', TRUSTED_PROXY_HOPS);
    app.use(cookieParser(COOKIE_SECRET));
    await app.init();
  }, 30_000);

  afterEach(async () => {
    await app.close();
  });

  async function statusOf(options: { forwardedFor: string; cookie?: string; path?: string }): Promise<number> {
    const pending = request(app.getHttpServer()).get(options.path ?? '/ping').set('X-Forwarded-For', options.forwardedFor);
    const response = await (options.cookie ? pending.set('Cookie', options.cookie) : pending);
    return response.status;
  }

  async function useUpLimit(options: { forwardedFor: string; cookie?: string }): Promise<void> {
    for (let count = 0; count < REQUEST_LIMIT; count += 1) {
      expect(await statusOf(options)).toBe(200);
    }
  }

  it('로그인한 사용자는 같은 IP를 써도 계정별로 따로 센다', async () => {
    await useUpLimit({ forwardedFor: '203.0.113.7', cookie: sessionCookie('user-a') });

    expect(await statusOf({ forwardedFor: '203.0.113.7', cookie: sessionCookie('user-a') })).toBe(429);
    expect(await statusOf({ forwardedFor: '203.0.113.7', cookie: sessionCookie('user-b') })).toBe(200);
  });

  it('로그인한 사용자는 IP를 바꿔도 같은 계정으로 센다', async () => {
    await useUpLimit({ forwardedFor: '203.0.113.7', cookie: sessionCookie('user-a') });

    expect(await statusOf({ forwardedFor: '198.51.100.9', cookie: sessionCookie('user-a') })).toBe(429);
  });

  it('로그인하지 않은 방문자는 접속 IP별로 센다', async () => {
    await useUpLimit({ forwardedFor: '203.0.113.7' });

    expect(await statusOf({ forwardedFor: '203.0.113.7' })).toBe(429);
    expect(await statusOf({ forwardedFor: '198.51.100.9' })).toBe(200);
  });

  it('방문자가 앞에 거짓 IP를 덧붙여도 프록시가 적은 마지막 IP로 센다', async () => {
    await useUpLimit({ forwardedFor: '1.1.1.1, 203.0.113.7' });

    expect(await statusOf({ forwardedFor: '2.2.2.2, 203.0.113.7' })).toBe(429);
  });

  it('계정과 기능을 바꿔 가며 보내도 같은 IP의 전체 요청 수는 제한된다', async () => {
    for (let count = 0; count < IP_REQUEST_LIMIT; count += 1) {
      const path = count % 2 === 0 ? '/ping' : '/ping/other';
      expect(await statusOf({ forwardedFor: '203.0.113.7', cookie: sessionCookie(`user-${count}`), path })).toBe(200);
    }

    expect(await statusOf({ forwardedFor: '203.0.113.7', cookie: sessionCookie('user-new') })).toBe(429);
    expect(await statusOf({ forwardedFor: '198.51.100.9', cookie: sessionCookie('user-new') })).toBe(200);
  });

  it('서명이 맞지 않는 쿠키로는 제한을 피할 수 없다', async () => {
    await useUpLimit({ forwardedFor: '203.0.113.7' });

    expect(await statusOf({ forwardedFor: '203.0.113.7', cookie: `${SESSION_COOKIE}=s%3Aforged.signature` })).toBe(429);
  });
});
