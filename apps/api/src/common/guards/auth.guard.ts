import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import type { Request } from 'express';
import { PrismaService } from '../../prisma/prisma.service.js';
import { parseSessionValue } from './session-value.js';

export const SESSION_COOKIE = 'bluprif_session';

export interface RequestWithUserId extends Request {
  signedCookies: Record<string, string | false>;
  userId: string;
}

/**
 * GitHub 로그인 후 발급한 서명된 세션 쿠키(bluprif_session)를 검사한다. main.ts에서
 * cookieParser(COOKIE_SECRET)로 서명을 걸어뒀기 때문에, 위조되거나 서명이 안 맞는 쿠키는
 * req.signedCookies에 아예 안 실린다. 그다음 쿠키의 세션 번호가 DB의 번호와 같은지 확인해서,
 * 로그아웃 전에 발급된 쿠키를 거절한다.
 */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<RequestWithUserId>();
    const session = parseSessionValue(request.signedCookies[SESSION_COOKIE]);
    if (!session) {
      throw new UnauthorizedException('로그인이 필요합니다.');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: session.userId },
      select: { sessionVersion: true },
    });
    if (user?.sessionVersion !== session.sessionVersion) {
      throw new UnauthorizedException('로그인이 필요합니다.');
    }

    request.userId = session.userId;
    return true;
  }
}
