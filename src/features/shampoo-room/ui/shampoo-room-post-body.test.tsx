import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import ShampooRoomPostBody from './shampoo-room-post-body';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const feed = 'https://www.instagram.com/p/DgcmfQ_xDH0/';

it('교육 글의 원본 URL을 숨기고 브라우저에서 원본 피드로 이동할 링크를 표시한다', () => {
  const { container } = render(
    <ShampooRoomPostBody category="EDUCATION" content={'신청 안내\n' + feed} source="web" />,
  );
  expect(container.textContent).toBe('신청 안내\n링크 이동');
  expect(screen.getByRole('link', { name: '링크 이동' }).getAttribute('href')).toBe(feed);
});

it.each([
  '링크 없는 교육',
  'https://',
  'https:///bad',
  'https://example.com:bad',
  'javascript:alert(1)',
])('유효한 웹 주소가 없으면 본문만 표시한다: %s', (content) => {
  const { container } = render(
    <ShampooRoomPostBody category="EDUCATION" content={content} source="app" />,
  );
  expect(screen.queryByRole('link')).toBeNull();
  expect(container.textContent).toBe(content);
});

it('일반 글의 URL은 원문을 유지한다', () => {
  const { container } = render(<ShampooRoomPostBody category="FREE" content={feed} source="web" />);
  expect(screen.queryByRole('link')).toBeNull();
  expect(container.textContent).toBe(feed);
});

it('앱에서는 선택한 교육 링크만 외부 브리지로 전달한다', () => {
  const postMessage = vi.fn();
  vi.stubGlobal('ExternalLink', { postMessage });
  render(
    <ShampooRoomPostBody
      category="EDUCATION"
      content={feed + '\nhttps://example.com/form'}
      source="app"
    />,
  );
  expect(fireEvent.click(screen.getAllByRole('link')[1])).toBe(false);
  expect(postMessage).toHaveBeenCalledWith(JSON.stringify('https://example.com/form'));
});
