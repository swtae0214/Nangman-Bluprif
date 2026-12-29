import { Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import { SESSION_COOKIE } from './auth.guard.js';
import { parseSessionValue } from './session-value.js';

/**
 * API 바로 앞에서 믿을 프록시 단계 수. 운영 구성은 Nginx Proxy Manager → web(Next) → api이고,
 * web은 X-Forwarded-For를 바꾸지 않고 그대로 넘긴다. 1단계만 믿으면 req.ip는 목록의 마지막 값,
 * 즉 Nginx Proxy Manager가 적은 접속 IP가 되고 방문자가 앞에 덧붙인 값은 무시된다.
 */
export const TRUSTED_PROXY_HOPS = 1;

interface ThrottledRequest {
  ip?: string;
  signedCookies?: Record<string, string | false>;
}

/**
 * 요청 제한을 "사람별"로 센다. 모든 요청이 web 컨테이너를 거쳐 들어오기 때문에, 기본 가드처럼
 * 소켓 IP로 세면 전체 사용자가 한도 하나를 나눠 쓰게 된다. 서명이 확인된 로그인 쿠키가 있으면
 * 계정별로, 없으면 접속 IP별로 센다.
 */
@Injectable()
export class UserThrottlerGuard extends ThrottlerGuard {
  protected override getTracker(req: ThrottledRequest): Promise<string> {
    const session = parseSessionValue(req.signedCookies?.[SESSION_COOKIE]);
    return Promise.resolve(session ? `user:${session.userId}` : `ip:${req.ip}`);
  }
}
