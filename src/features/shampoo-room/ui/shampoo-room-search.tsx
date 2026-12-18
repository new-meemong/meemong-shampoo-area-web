'use client';

import PostDeletedToast from './components/post-deleted-toast';

import CommunityConfirm from './components/community-confirm';
import EmptySearchIcon from '@/assets/icons/community-search-empty.svg';
import ClearSearchIcon from '@/assets/icons/community-search-clear.svg';
import { useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Check from '@/assets/icons/community-sort-check.svg';
import ChevronDown from '@/assets/icons/community-down.svg';
import X from '@/assets/icons/community-remove.svg';
import { ShampooRoomCard, type ShampooRoomCategory } from '@/entities/shampoo-room';

import { Drawer, DrawerContent, DrawerTitle } from '@/shared/ui/drawer';
import { Chip } from '@/shared/ui/chip';
import { useRouterWithUser } from '@/shared/hooks/use-router-with-user';
import { useIntersectionObserver } from '@/shared/hooks/use-intersection-observer';
import formatAddress from '@/shared/lib/format-address';
import formatDateTime from '@/shared/lib/formatDateTime';
import { deleteRecentSearch, getRecentSearches, recordSearch, searchPosts } from '../api';
import { normalizeCommunityQuery } from '../model/search-text';
import { useOpenShampooRoom } from '../model/use-open-shampoo-room';

const categories = {
  ALL: '전체',
  FREE: '자유글',
  EDUCATION: '교육',
  PRODUCT: '제품',
  MARKET: '사고팔고',
} as const;
const sorts = { relevance: '정확도순', latest: '최신순' } as const;
type Category = 'ALL' | ShampooRoomCategory;
type Sort = keyof typeof sorts;

export default function ShampooRoomSearch() {
  const [clearing, setClearing] = useState(false);
  const params = useSearchParams();
  const query = params.get('q') ?? '';
  const rawCategory = params.get('category') ?? '';
  const category = Object.hasOwn(categories, rawCategory) ? (rawCategory as Category) : 'ALL';
  const sort = params.get('sort') === 'latest' ? 'latest' : 'relevance';
  const { back, userId } = useRouterWithUser();
  const [draft, setDraft] = useState(query);
  const [editing, setEditing] = useState(!query);
  const [sortOpen, setSortOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const openPost = useOpenShampooRoom('search');
  const client = useQueryClient();
  const recentKey = ['shampoo-room-recent-searches', userId];
  const recent = useQuery({ queryKey: recentKey, queryFn: getRecentSearches, enabled: editing });
  const refreshRecent = () => client.invalidateQueries({ queryKey: recentKey });
  const save = useMutation({
    mutationFn: recordSearch,
    onSuccess: refreshRecent,
    scope: { id: 'community-search-history' },
  });
  const remove = useMutation({
    mutationFn: deleteRecentSearch,
    onSuccess: refreshRecent,
    scope: { id: 'community-search-history' },
  });
  // Repeating a query replaces its history ID. Wait for the new list before deleting.
  const historyBusy = save.isPending || remove.isPending || recent.isFetching;
  const resultsKey = (order: Sort) => ['shampoo-rooms', 'search', userId, query, category, order];
  const results = useInfiniteQuery({
    queryKey: resultsKey(sort),
    queryFn: ({ pageParam }) =>
      searchPosts(query, category === 'ALL' ? undefined : category, sort, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (page) => page.__nextCursor ?? undefined,
    enabled: !!query && !editing,
    refetchOnWindowFocus: 'always',
  });
  const nextRef = useIntersectionObserver({
    enabled: results.hasNextPage && !results.isFetching && !results.isFetchNextPageError,
    onIntersect: () => void results.fetchNextPage(),
  });
  const updateResults = (value: string, nextCategory: Category, nextSort: Sort) => {
    // Keep the committed view on this history entry when returning from post detail.
    const url = new URL(window.location.href);
    url.searchParams.set('q', value);
    url.searchParams.set('category', nextCategory);
    url.searchParams.set('sort', nextSort);
    window.history.replaceState(null, '', url);
  };
  function submit(value: string) {
    const normalized = normalizeCommunityQuery(value);
    if (!normalized) return;
    if (Array.from(normalized).length > 30) {
      input.current?.setCustomValidity('검색어는 30자까지 입력할 수 있어요');
      input.current?.reportValidity();
      return;
    }
    input.current?.setCustomValidity('');
    save.mutate(value);
    setDraft(value);
    setEditing(false);
    updateResults(value, value === query ? category : 'ALL', value === query ? sort : 'relevance');
    input.current?.blur();
  }
  const page = results.data?.pages[0];
  return (
    <main className="h-dvh overflow-y-auto bg-white text-[#2f343c]">
      <PostDeletedToast />
      {clearing && (
        <CommunityConfirm
          title="최근 검색 내용을 모두 삭제할까요?"
          onClose={() => setClearing(false)}
          onConfirm={() => remove.mutate(undefined)}
        />
      )}
      <form
        className="flex h-[46px] items-center pl-4"
        onSubmit={(event) => {
          event.preventDefault();
          submit(draft);
        }}
      >
        <div className="flex min-w-0 h-11 flex-1 items-center rounded-[10px] bg-[#eff1f4] pl-2">
          <input
            ref={input}
            autoFocus={!query}
            aria-label="제목, 본문 검색"
            placeholder="제목, 본문 검색"
            enterKeyHint="search"
            value={draft}
            maxLength={4096}
            onFocus={() => setEditing(true)}
            onChange={(event) => {
              event.target.setCustomValidity('');
              setDraft(event.target.value);
            }}
            className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[#99a2ad]"
          />
          {!!draft && (
            <button
              type="button"
              aria-label="검색어 지우기"
              onClick={() => {
                input.current?.setCustomValidity('');
                setDraft('');
                input.current?.focus();
              }}
            >
              <ClearSearchIcon className="m-2 size-5" />
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={back}
          className="h-full w-[49px] shrink-0 text-sm font-semibold"
        >
          취소
        </button>
      </form>
      {editing ? (
        <>
          {recent.isError && (
            <button onClick={() => recent.refetch()}>최근 검색어 다시 불러오기</button>
          )}
          {!!recent.data?.dataList.length && (
            <>
              <div className="flex h-9 items-center justify-between px-4 text-[13px]">
                <span className="font-semibold">최근 검색</span>
                <button
                  disabled={historyBusy || recent.isError}
                  onClick={() => setClearing(true)}
                  className="text-[#99a2ad]"
                >
                  전체삭제
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5 px-4 pt-1 pb-3">
                {recent.data.dataList.map((item) => (
                  <div
                    key={item.id}
                    className="flex h-8 min-w-12 max-w-40 items-center gap-1 rounded-full bg-[#eff1f4] px-3 text-sm"
                  >
                    <button className="truncate" onClick={() => submit(item.rawQuery)}>
                      {item.rawQuery.trim()}
                    </button>
                    <button
                      aria-label={item.rawQuery.trim() + ' 삭제'}
                      disabled={historyBusy || recent.isError}
                      onClick={() => remove.mutate(item.id)}
                    >
                      <X />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
          {remove.isError && <p role="alert">{remove.error.message}</p>}
        </>
      ) : (
        <>
          <div className="flex gap-2 overflow-x-auto scrollbar-hide px-4 py-2.5">
            {(Object.keys(categories) as Category[]).map((key) => (
              <Chip
                key={key}
                aria-pressed={category === key}
                variant={category === key ? 'selected' : 'default'}
                appearance="search"
                onClick={() => updateResults(query, key, sort)}
              >
                {categories[key]}
              </Chip>
            ))}
          </div>
          {save.isError && <p role="alert">{save.error.message}</p>}
          {results.isError && (
            <button
              onClick={() =>
                results.isFetchNextPageError ? results.fetchNextPage() : results.refetch()
              }
            >
              {results.error.message} · 다시 시도
            </button>
          )}
          {results.isLoading && (
            <p role="status" className="px-5">
              불러오는 중...
            </p>
          )}
          {page &&
            (page.totalCount === 0 ? (
              <div className="flex flex-col items-center gap-4 pt-[52px]">
                <EmptySearchIcon aria-hidden="true" className="size-12" />
                <strong>검색 결과가 없어요</strong>
              </div>
            ) : (
              <>
                <div className="flex h-9 items-center justify-between px-5 text-sm text-[#525a66]">
                  <span>총 {page.totalCount}개</span>
                  <button className="flex items-center gap-1" onClick={() => setSortOpen(true)}>
                    {sorts[sort]}
                    <ChevronDown />
                  </button>
                </div>
                {results.data?.pages
                  .flatMap((p) => p.dataList)
                  .map((post, index) => (
                    <ShampooRoomCard
                      divider={index > 0}
                      key={post.id}
                      post={{ ...post, images: post.imageList, content: post.contentPreview }}
                      formattedAddress={formatAddress(post.address ?? '')}
                      formattedDate={formatDateTime(post.createdAt)}
                      showCategoryLabel
                      onClick={() => openPost(post)}
                    />
                  ))}
                <div ref={nextRef} className="h-px" />
              </>
            ))}
          <Drawer open={sortOpen} onOpenChange={setSortOpen}>
            <DrawerContent
              hideHandle
              overlayClassName="bg-[#1d202470]"
              aria-describedby={undefined}
              className="mx-auto max-w-2xl bg-white pb-[env(safe-area-inset-bottom)] data-[vaul-drawer-direction=bottom]:rounded-t-[24px]"
            >
              <div className="mx-auto mt-2.5 h-1 w-[54px] rounded-full bg-[#dfe2e7]" />
              <DrawerTitle className="px-4 pt-4 pb-5 text-lg font-semibold leading-[26px] text-[#2f343c]">
                정렬
              </DrawerTitle>
              <div className="flex flex-col gap-2">
                {(Object.keys(sorts) as Sort[]).map((key) => (
                  <button
                    key={key}
                    aria-pressed={sort === key}
                    className={`flex w-full items-center justify-between px-5 py-4 leading-[22px] ${sort === key ? 'text-[14px] font-semibold text-[#2f343c]' : 'text-[15px] text-[#525a66]'}`}
                    onClick={() => {
                      // A previously selected sort may still have several cached pages.
                      if (key !== sort)
                        client.removeQueries({ queryKey: resultsKey(key), exact: true });
                      updateResults(query, category, key);
                      setSortOpen(false);
                    }}
                  >
                    {sorts[key]}
                    {sort === key && <Check />}
                  </button>
                ))}
              </div>
            </DrawerContent>
          </Drawer>
        </>
      )}
    </main>
  );
}
