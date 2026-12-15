'use client';

import type { ShampooRoomCategory } from '@/entities/shampoo-room';
import type { SelectedRegion } from '@/shared/lib/auth';
import { getShampooRooms } from '../api';
import { normalizeSource, openInAppWebView } from '@/shared/lib/app-bridge';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import useSelectedRegion, {
  convertSelectedRegionToAddresses,
} from './use-selected-region';

import { useOpenShampooRoom } from './use-open-shampoo-room';
import { ROUTES } from '@/shared';
import { SEARCH_PARAMS } from '@/shared/constants/search-params';
import { useIntersectionObserver } from '@/shared/hooks/use-intersection-observer';
import { useRouterWithUser } from '@/shared/hooks/use-router-with-user';
import { useSearchParams } from 'next/navigation';

export type CategoryTab = 'ALL' | 'FREE' | 'EDUCATION' | 'PRODUCT' | 'MARKET';
export type FilterTab = 'NONE' | 'MINE' | 'COMMENTED' | 'REGION';

const categoryToApi = (category: CategoryTab): ShampooRoomCategory | undefined => {
  if (category === 'ALL') return undefined;
  return category;
};

export function useShampooRoomList() {
  const { push } = useRouterWithUser();
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const source = normalizeSource(searchParams.get(SEARCH_PARAMS.SOURCE));
  const { userSelectedRegionData, setSelectedRegionData } = useSelectedRegion();

  const [categoryTab, setCategory] = useState<CategoryTab>('ALL');
  const [regionOpen, setRegionOpen] = useState(false);
  const [filterTab, setFilterTab] = useState<FilterTab>('NONE');


  useEffect(() => {
    if (!userSelectedRegionData) {
      setFilterTab((prev) => (prev === 'REGION' ? 'NONE' : prev));
      return;
    }

    setCategory('ALL');
    setFilterTab('REGION');
  }, [userSelectedRegionData]);

  useEffect(() => {
    if (source !== 'app') return;

    let becameHidden = false;

    const refreshList = () => {
      queryClient.invalidateQueries({ queryKey: ['shampoo-rooms'] });
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        becameHidden = true;
        return;
      }

      if (document.visibilityState === 'visible' && becameHidden) {
        becameHidden = false;
        refreshList();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [queryClient, source]);

  const addresses = useMemo(() => {
    if (filterTab !== 'REGION') return undefined;
    return convertSelectedRegionToAddresses(userSelectedRegionData);
  }, [filterTab, userSelectedRegionData]);

  const handleFilterTabClick = useCallback(
    (tab: FilterTab) => {
      if (tab === 'REGION') {
        setRegionOpen(true);
        return;
      }

      if (userSelectedRegionData) {
        setSelectedRegionData(null);
      }

      setCategory('ALL');
      setFilterTab((prev) => (prev === tab ? 'NONE' : tab));
    },
    [setSelectedRegionData, userSelectedRegionData],
  );

  function applyRegion(region: SelectedRegion | null) {
    setSelectedRegionData(region);
    setFilterTab(region ? 'REGION' : 'NONE');
    setCategory('ALL');
    setRegionOpen(false);
  }

  const handleWritePostClick = useCallback(() => {
    if (source === 'app') {
      const webPath = '/posts/create';
      const opened = openInAppWebView('/shampoo-area/posts/create');
      if (!opened) {
        push(webPath);
      }
      // 브리지 전환 성공 시 현재(리스트) 웹뷰 라우팅을 막아 상세/작성 화면이
      // 배경 웹뷰에 중복으로 쌓이는 현상을 방지한다.
      return;
    }

    push('/posts/create');
  }, [push, source]);

  const handleVideoAdPlayClick = useCallback(() => {
    if (source === 'app') {
      const opened = openInAppWebView('/shampoo-area/posts/video-ad');
      if (!opened) {
        push(ROUTES.POSTS_VIDEO_AD);
      }
      return;
    }

    push(ROUTES.POSTS_VIDEO_AD);
  }, [push, source]);

  const { data, isLoading, hasNextPage, fetchNextPage, isFetchingNextPage } = useInfiniteQuery({
    queryKey: ['shampoo-rooms', categoryTab, filterTab, addresses?.join(',')],
    queryFn: ({ pageParam }) =>
      getShampooRooms({
        __nextCursor: pageParam,
        __limit: 20,
        category: categoryToApi(categoryTab),
        isMine: filterTab === 'MINE' ? true : undefined,
        isMineComment: filterTab === 'COMMENTED' ? true : undefined,
        addresses,
      }),
    getNextPageParam: (lastPage) => lastPage.__nextCursor,
    initialPageParam: undefined as string | undefined,
  });

  const posts = useMemo(() => data?.pages.flatMap((page) => page.dataList) ?? [], [data?.pages]);

  const handleFetchNextPage = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  const observerRef = useIntersectionObserver({
    onIntersect: handleFetchNextPage,
    enabled: !!hasNextPage,
  });

  const handlePostClick = useOpenShampooRoom();

  const observerTargetIndex = posts.length <= 1 ? 0 : posts.length - 2;

  return {
    categoryTab,
    setCategoryTab: (category: CategoryTab) => {
      setSelectedRegionData(null);
      setFilterTab('NONE');
      setCategory(category);
    },
    filterTab,
    handleFilterTabClick,
    regionOpen,
    closeRegion: () => setRegionOpen(false),
    applyRegion,
    region: userSelectedRegionData,
    posts,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    observerRef,
    observerTargetIndex,
    handlePostClick,
    handleVideoAdPlayClick,
    handleWritePostClick,
    push,
  };
}
