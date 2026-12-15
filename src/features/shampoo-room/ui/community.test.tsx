import { StrictMode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { apiClient } from '@/shared/api/client';
import ShampooRoomSearch from './shampoo-room-search';
import ShampooRoomDetail from './shampoo-room-detail';

vi.mock('@/assets/icons/community-reply.svg', () => ({ default: () => null }));
vi.mock('@/assets/icons/community-sort-check.svg', () => ({ default: () => null }));
vi.mock('@/assets/icons/community-down.svg', () => ({ default: () => null }));
vi.mock('@/assets/icons/community-search-clear.svg', () => ({ default: () => null }));
const router = vi.hoisted(() => ({ back: vi.fn(), replace: vi.fn(), params: 'userId=7' }));
vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(router.params),
  useRouter: () => router,
}));
vi.mock('@/shared/ui/hooks/use-show-image-viewer-modal', () => ({ default: () => vi.fn() }));
vi.mock('@/shared/api/client', () => ({
  apiClient: { get: vi.fn(), getList: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() },
}));
vi.mock('@/assets/icons/community-remove.svg', () => ({ default: () => null }));
vi.mock('@/assets/icons/community-avatar.svg', () => ({ default: () => null }));
vi.mock('@/assets/icons/community-author.svg', () => ({ default: () => null }));
vi.mock('@/assets/icons/community-dots.svg', () => ({ default: () => null }));
vi.mock('@/assets/icons/community-more.svg', () => ({ default: () => null }));
vi.mock('@/assets/icons/community-chat.svg', () => ({ default: () => null }));
vi.mock('@/assets/icons/community-share.svg', () => ({ default: () => null }));
vi.mock('@/assets/icons/community-like.svg', () => ({ default: () => null }));
vi.mock('@/assets/icons/community-tick.svg', () => ({ default: () => null }));
vi.mock('@/assets/icons/community-send.svg', () => ({ default: () => null }));
vi.mock('@/assets/icons/community-send-active.svg', () => ({ default: () => null }));
vi.mock('@/assets/icons/community-close.svg', () => ({ default: () => null }));
vi.mock('@/assets/icons/community-lock.svg', () => ({ default: () => null }));
vi.mock('@/assets/icons/chevron-left.svg', () => ({ default: () => null }));

afterEach(() => {
  cleanup();
  router.params = 'userId=7';
  vi.useRealTimers();
  vi.resetAllMocks();
});
function mount(detail = false, owner = false) {
  const createdAt = '2026-03-31T00:00:00Z';
  vi.mocked(apiClient.getList).mockResolvedValue({ dataList: [], dataCount: 0 });
  vi.mocked(apiClient.get).mockResolvedValue({
    data: {
      id: 1,
      isMine: owner,
      isRead: true,
      images: [],
      title: '제목',
      content: '내용',
      createdAt,
    },
    success: true,
  });
  vi.mocked(apiClient.post).mockImplementation(async (url, body) => {
    if (url === 'shampoo-rooms/1/view' && body === undefined) return { success: true, data: null };
    if (
      url !== 'shampoo-rooms/1/comments' ||
      !body ||
      typeof body !== 'object' ||
      !('content' in body) ||
      typeof body.content !== 'string' ||
      !body.content.trim() ||
      ('isSecret' in body && typeof body.isSecret !== 'boolean') ||
      ('parentCommentId' in body && body.parentCommentId !== 55) ||
      Object.keys(body).some((key) => !['content', 'parentCommentId', 'isSecret'].includes(key))
    )
      throw Error('잘못된 댓글 요청');
    return { success: true, data: { id: 56 } };
  });
  vi.mocked(apiClient.patch).mockImplementation(async (url, body) => {
    if (
      url !== 'shampoo-rooms/1/comments/55' ||
      !body ||
      typeof body !== 'object' ||
      !('content' in body) ||
      typeof body.content !== 'string' ||
      !body.content.trim() ||
      Object.keys(body).length !== 1
    )
      throw Error('잘못된 수정 요청');
    return { success: true, data: null };
  });
  vi.mocked(apiClient.delete).mockImplementation(async (url) => {
    if (url !== 'shampoo-rooms/recent-searches') throw Error('잘못된 삭제 요청');
    return { success: true, data: null };
  });
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  });
  if (detail) {
    client.setQueryData(['shampoo-room-detail', '1'], {
      id: 1,
      isMine: owner,
      isRead: true,
      images: [],
      title: '제목',
      content: '내용',
      createdAt,
    });
    client.setQueryData(['shampoo-room-comments', '1'], {
      pageParams: [undefined],
      pages: [
        {
          dataList: [
            {
              id: 55,
              createdAt,
              content: '기존 글',
              user: { anonymousNumber: 3 },
              isEdited: true,
              isMine: true,
              isSecret: true,
              replies: [],
            },
          ],
        },
      ],
    });
  } else {
    client.setQueryData(['shampoo-room-recent-searches', '7'], {
      dataList: [{ id: 'ae7aebc6-d78c-45e5-83e8-8caf7bf7f3f4', rawQuery: ' 노쇼 ', query: '노쇼' }],
    });
  }
  const view = render(
    <QueryClientProvider client={client}>
      {detail ? <ShampooRoomDetail postId="1" /> : <ShampooRoomSearch />}
    </QueryClientProvider>,
  );
  return { client, view };
}

const button = (name: string) => screen.getByRole('button', { name });
it('최근 검색 전체삭제를 취소하면 기록을 유지하고 확인한 경우에만 삭제한다', async () => {
  mount();
  fireEvent.click(button('전체삭제'));
  fireEvent.click(within(screen.getByRole('dialog')).getByText('취소'));
  expect(apiClient.delete).not.toHaveBeenCalled();
  fireEvent.click(button('전체삭제'));
  fireEvent.click(button('확인'));
  await waitFor(() =>
    expect(apiClient.delete).toHaveBeenCalledWith('shampoo-rooms/recent-searches'),
  );
  expect(apiClient.delete).toHaveBeenCalledTimes(1);
  await waitFor(() => expect(screen.queryByText('최근 검색')).toBeNull());
});
it('글쓴이의 원댓글은 공개로 제한하고 비밀 답글을 취소하면 체크 상태를 지운다', async () => {
  mount(true, true);
  expect(screen.queryByRole('checkbox')).toBeNull();
  fireEvent.click(button('답글달기'));
  expect(screen.getByText('익명3님에게 답글 작성 중')).toBeTruthy();
  fireEvent.click(screen.getByRole('checkbox'));
  fireEvent.click(button('취소'));
  expect(screen.queryByRole('checkbox')).toBeNull();
  fireEvent.change(screen.getByRole('textbox'), { target: { value: ' 공개 ' } });
  fireEvent.click(button('등록'));
  await waitFor(() =>
    expect(apiClient.post).toHaveBeenCalledWith('shampoo-rooms/1/comments', {
      content: '공개',
      isSecret: false,
    }),
  );
});
it('글쓴이도 비밀 답글을 선택한 원댓글에 등록할 수 있다', async () => {
  mount(true, true);
  fireEvent.click(button('답글달기'));
  fireEvent.click(screen.getByRole('checkbox'));
  fireEvent.change(screen.getByRole('textbox'), { target: { value: '답글' } });
  fireEvent.click(button('등록'));
  await waitFor(() =>
    expect(apiClient.post).toHaveBeenCalledWith('shampoo-rooms/1/comments', {
      content: '답글',
      parentCommentId: 55,
      isSecret: true,
    }),
  );
});
it('비밀댓글을 수정할 때는 비밀 설정을 숨기고 본문만 보낸다', async () => {
  mount(true);
  expect(screen.getByText(/\[수정됨\]/)).toBeTruthy();
  fireEvent.keyDown(button('댓글 더보기'), { key: 'Enter' });
  fireEvent.click(await screen.findByRole('menuitem', { name: '수정' }));
  expect(screen.getByText('댓글 수정 중')).toBeTruthy();
  expect(screen.queryByRole('checkbox')).toBeNull();
  fireEvent.change(screen.getByRole('textbox'), { target: { value: '수정한 글' } });
  fireEvent.click(button('등록'));
  await waitFor(() =>
    expect(apiClient.patch).toHaveBeenCalledWith('shampoo-rooms/1/comments/55', {
      content: '수정한 글',
    }),
  );
  expect(await screen.findByRole('status')).toBeTruthy();
});

it('게시글 삭제 완료 알림은 같은 계정의 복귀 화면에서 한 번만 표시한다', async () => {
  const { notifyPostDeleted } = await import('./components/post-deleted-toast');
  notifyPostDeleted('8');
  mount();
  expect(screen.queryByRole('status')).toBeNull();
  cleanup();
  notifyPostDeleted('7');
  mount();
  expect(screen.getByRole('status').textContent).toBe('게시글이 삭제되었습니다');
  cleanup();
  mount();
  expect(screen.queryByRole('status')).toBeNull();
  localStorage.removeItem('community-post-deleted-8');
});

it('비밀 원댓글 초안을 답글로 바꿔도 공개로 전환하지 않는다', async () => {
  mount(true);
  fireEvent.click(screen.getByRole('checkbox'));
  fireEvent.change(screen.getByRole('textbox'), { target: { value: '비밀 초안' } });
  fireEvent.click(button('답글달기'));
  expect((screen.getByRole('checkbox') as HTMLInputElement).checked).toBe(true);
  fireEvent.click(button('등록'));
  await waitFor(() =>
    expect(apiClient.post).toHaveBeenCalledWith('shampoo-rooms/1/comments', {
      content: '비밀 초안',
      isSecret: true,
      parentCommentId: 55,
    }),
  );
});

it('검색에서 연 내 글은 삭제 성공 후 이전 검색 화면으로 돌아간다', async () => {
  router.params = 'userId=7&from=search';
  mount(true, true);
  vi.mocked(apiClient.delete).mockImplementationOnce(async (url) => {
    if (url !== 'shampoo-rooms/1') throw Error('잘못된 글 삭제 경로');
    return { success: true, data: null };
  });
  fireEvent.keyDown(button('글 더보기'), { key: 'Enter' });
  fireEvent.click(await screen.findByRole('menuitem', { name: '삭제' }));
  expect(router.back).not.toHaveBeenCalled();
  fireEvent.click(button('확인'));
  await waitFor(() => expect(router.back).toHaveBeenCalledTimes(1));
  expect(router.replace).not.toHaveBeenCalled();
  localStorage.removeItem('community-post-deleted-7');
});

it('최근 검색어 재저장이 끝나기 전에는 예전 ID로 삭제하지 않는다', async () => {
  mount();
  let finish!: () => void;
  const pending = new Promise<void>((resolve) => {
    finish = resolve;
  });
  vi.mocked(apiClient.post).mockImplementationOnce(async (url, body) => {
    if (
      url !== 'shampoo-rooms/searches' ||
      JSON.stringify(body) !== JSON.stringify({ query: ' 노쇼 ' })
    )
      throw Error('원문만 전송해야 함');
    await pending;
    return { success: true, data: null };
  });
  fireEvent.click(button('노쇼'));
  await waitFor(() =>
    expect(apiClient.post).toHaveBeenCalledWith('shampoo-rooms/searches', { query: ' 노쇼 ' }),
  );
  fireEvent.focus(screen.getByRole('textbox'));
  expect((button('노쇼 삭제') as HTMLButtonElement).disabled).toBe(true);
  fireEvent.click(button('노쇼 삭제'));
  expect(apiClient.delete).not.toHaveBeenCalled();
  finish();
  await waitFor(() => expect(screen.queryByText('최근 검색')).toBeNull());
});

it('StrictMode에서 삭제 알림을 한 번 소비하고 2초 뒤 닫는다', async () => {
  const { default: PostDeletedToast, notifyPostDeleted } = await import(
    './components/post-deleted-toast'
  );
  const { act } = await import('@testing-library/react');
  vi.useFakeTimers();
  notifyPostDeleted('7');
  render(
    <StrictMode>
      <PostDeletedToast />
    </StrictMode>,
  );
  expect(screen.getByRole('status')).toBeTruthy();
  act(() => vi.advanceTimersByTime(2000));
  expect(screen.queryByRole('status')).toBeNull();
});

const deletedRoot = {
  id: 55,
  createdAt: '2026-03-31T00:00:00Z',
  isMine: false,
  isDeleted: true,
  isEdited: false,
  isSecret: false,
  content: '삭제된 댓글입니다.',
  user: { name: '익명', anonymousNumber: null },
};
const secretReply = {
  ...deletedRoot,
  id: 56,
  isDeleted: false,
  isSecret: true,
  content: '보존한 비밀 답글',
  user: { anonymousNumber: 4 },
};
function refreshThread(client: QueryClient, reply = secretReply) {
  client.setQueryData(['shampoo-room-comments', '1'], {
    pageParams: [undefined],
    pages: [{ dataList: [{ ...deletedRoot, replies: [reply] }] }],
  });
}
it('원댓글 삭제 후 작성 중이던 답글을 취소하고 서버가 허용한 비밀 답글은 표시한다', async () => {
  const { client } = mount(true);
  fireEvent.click(button('답글달기'));
  fireEvent.change(screen.getByRole('textbox'), { target: { value: '전송하지 않을 초안' } });
  refreshThread(client);
  expect(await screen.findByText('삭제된 댓글입니다')).toBeTruthy();
  expect(screen.getByText('보존한 비밀 답글')).toBeTruthy();
  expect(screen.queryByText(/작성 중/)).toBeNull();
  expect(screen.queryByText(/수정됨/)).toBeNull();
  expect(screen.queryByText('익명')).toBeNull();
  expect(screen.queryByRole('button', { name: '답글달기' })).toBeNull();
  expect(screen.queryByRole('button', { name: '댓글 더보기' })).toBeNull();
  expect((screen.getByRole('textbox') as HTMLTextAreaElement).value).toBe('');
});
it('삭제된 원댓글의 비밀 답글이 마스킹되면 답글 작성자도 숨긴다', async () => {
  const { client } = mount(true);
  refreshThread(client, { ...secretReply, content: '비밀댓글입니다.' });
  expect(await screen.findByText('비밀댓글입니다')).toBeTruthy();
  expect(screen.queryByText('익명4')).toBeNull();
});
it('마지막 답글 삭제 후 재조회한 목록에서 삭제 표시까지 사라진다', async () => {
  const { client } = mount(true);
  refreshThread(client, { ...secretReply, isMine: true });
  await screen.findByText('삭제된 댓글입니다');
  vi.mocked(apiClient.delete).mockImplementationOnce(async (...args) => {
    if (args[0] !== 'shampoo-rooms/1/comments/56' || args.length !== 1)
      throw Error('답글 삭제 요청 오류');
    return { success: true, data: null };
  });
  fireEvent.keyDown(button('댓글 더보기'), { key: 'Enter' });
  fireEvent.click(await screen.findByRole('menuitem', { name: '삭제' }));
  fireEvent.click(button('확인'));
  await waitFor(() => expect(screen.queryByText('삭제된 댓글입니다')).toBeNull());
  expect(apiClient.delete).toHaveBeenCalledWith('shampoo-rooms/1/comments/56');
  expect(screen.queryByText('보존한 비밀 답글')).toBeNull();
});

it('이미 두 페이지를 본 정렬로 전환해도 첫 페이지부터 다시 요청한다', async () => {
  router.params = 'userId=7&q=교육';
  const { client, view } = mount();
  const page = { dataList: [], dataCount: 0, totalCount: 30 };
  client.setQueryData(['shampoo-rooms', 'search', '7', '교육', 'ALL', 'latest'], {
    pages: [page, page],
    pageParams: [undefined, 'old'],
  });
  vi.mocked(apiClient.getList).mockImplementation(async (url, options) => {
    if (
      url !== 'shampoo-rooms/searches' ||
      options?.searchParams?.toString() !==
        new URLSearchParams({ query: '교육', orderBy: 'latest' }).toString()
    )
      throw Error('잘못된 검색 요청');
    return page;
  });
  await screen.findByText('정확도순');
  fireEvent.click(button('정확도순'));
  fireEvent.click(await screen.findByText('최신순'));
  router.params = window.location.search.slice(1);
  view.rerender(
    <QueryClientProvider client={client}>
      <ShampooRoomSearch />
    </QueryClientProvider>,
  );
  expect(await screen.findByText('총 30개')).toBeTruthy();
  expect(apiClient.getList).toHaveBeenCalledTimes(2);
  window.history.replaceState(null, '', '/');
});
