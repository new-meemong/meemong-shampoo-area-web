import { describe, expect, it } from 'vitest';
import { normalizeCommunityQuery } from './search-text';

describe('검색 확정 입력', () => {
  it('원문의 호환 문자, 굽은 따옴표와 장식을 서버 길이 기준으로 정리한다', () => {
    expect(normalizeCommunityQuery('  Ｍｅｎ‘s★  컷  ')).toBe('mens 컷');
    expect(normalizeCommunityQuery('☆✔  ')).toBe('');
    expect(Array.from(normalizeCommunityQuery('가'.repeat(30) + '★'))).toHaveLength(30);
  });
});
