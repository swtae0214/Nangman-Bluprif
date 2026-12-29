/**
 * 로그인 쿠키에 담는 값은 "계정ID.세션번호"다. 서명은 cookie-parser가 따로 붙인다.
 * 로그아웃하면 DB의 users.session_version이 올라가서, 예전 번호가 담긴 쿠키는 더 이상 통하지 않는다.
 */
export interface SessionValue {
  userId: string;
  sessionVersion: number;
}

const SEPARATOR = '.';

export function formatSessionValue({ userId, sessionVersion }: SessionValue): string {
  return `${userId}${SEPARATOR}${sessionVersion}`;
}

/** 서명 검증에 실패했거나(false), 없거나, 번호가 없는 옛 형식의 쿠키면 null을 돌려준다. */
export function parseSessionValue(value: string | false | undefined): SessionValue | null {
  if (!value) return null;

  const separatorIndex = value.lastIndexOf(SEPARATOR);
  if (separatorIndex <= 0) return null;

  const versionText = value.slice(separatorIndex + 1);
  if (!/^\d+$/.test(versionText)) return null;

  return { userId: value.slice(0, separatorIndex), sessionVersion: Number(versionText) };
}
