import type { ExecutionContext } from '@nestjs/common';
import type { ThrottlerOptions } from '@nestjs/throttler';

const RATE_LIMIT_WINDOW_MS = 60_000;
/** 한 사람(로그인하면 계정, 아니면 IP)이 기능 하나를 1분에 부를 수 있는 횟수. */
const PER_USER_MAX_REQUESTS = 120;
/** 한 IP가 1분에 보낼 수 있는 전체 요청 수 — 한 곳에서 계정 여러 개를 돌리는 것을 막는다. 학교처럼 IP를 같이 쓰는 곳을 고려해 넉넉히 잡았다. */
const PER_IP_MAX_REQUESTS = 600;

export function createRateLimits(
  perUserLimit: number = PER_USER_MAX_REQUESTS,
  perIpLimit: number = PER_IP_MAX_REQUESTS,
): ThrottlerOptions[] {
  return [
    // 세는 대상은 UserThrottlerGuard.getTracker가 정한다.
    { name: 'default', ttl: RATE_LIMIT_WINDOW_MS, limit: perUserLimit },
    {
      name: 'ip',
      ttl: RATE_LIMIT_WINDOW_MS,
      limit: perIpLimit,
      getTracker: (req: Record<string, unknown>) => `ip:${String(req.ip)}`,
      // 기본 키는 기능(핸들러)마다 따로 세므로, IP 제한은 키에서 기능 이름을 빼서 전체를 합산한다.
      generateKey: (_context: ExecutionContext, tracker: string, throttlerName: string) => `${throttlerName}:${tracker}`,
    },
  ];
}
