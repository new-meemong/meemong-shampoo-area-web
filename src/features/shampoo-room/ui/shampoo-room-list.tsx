'use client';

import PostDeletedToast from './components/post-deleted-toast';

import type { ComponentType, SVGProps } from 'react';

import CommentIcon from '@/assets/icons/community-comments.svg';
import { RegionFilterSheet } from './shampoo-room-select-region';
import DownIcon from '@/assets/icons/community-down.svg';
import ProfileIcon from '@/assets/icons/community-mine.svg';
import Search from '@/assets/icons/community-search.svg';

import formatAddress from '@/shared/lib/format-address';
import formatDateTime from '@/shared/lib/formatDateTime';
import { ShampooRoomCard } from '@/entities/shampoo-room';
import ShampooRoomWritePostButton from './components/shampoo-room-write-post-button';
import ShampooRoomVideoAdBanner from './components/shampoo-room-video-ad-banner';

import {
  useShampooRoomList,
  type CategoryTab,
  type FilterTab,
} from '../model/use-shampoo-room-list';

const CATEGORY_TABS: Array<{ label: string; value: CategoryTab }> = [
  { label: '전체', value: 'ALL' },
  { label: '자유글', value: 'FREE' },
  { label: '교육', value: 'EDUCATION' },
  { label: '제품', value: 'PRODUCT' },
  { label: '사고팔고', value: 'MARKET' },
];

const FILTER_TABS: Array<{
  label: string;
  value: FilterTab;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
}> = [
  { label: '내 글', value: 'MINE', icon: ProfileIcon },
  { label: '댓글 단', value: 'COMMENTED', icon: CommentIcon },
  { label: '지역', value: 'REGION', icon: DownIcon },
];

const VIDEO_AD_INSERT_AFTER_POST_COUNT = 3;

export default function ShampooRoomList() {
  const {
    push,
    categoryTab,
    setCategoryTab,
    filterTab,
    regionOpen,
    region,
    closeRegion,
    applyRegion,
    handleFilterTabClick,
    posts,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    observerRef,
    observerTargetIndex,
    handlePostClick,
    handleVideoAdPlayClick,
    handleWritePostClick,
  } = useShampooRoomList();
  const shouldShowVideoAd = categoryTab === 'ALL' && filterTab === 'NONE';
  const videoAdInsertIndex =
    posts.length > 0 ? Math.min(VIDEO_AD_INSERT_AFTER_POST_COUNT - 1, posts.length - 1) : -1;

  return (
    <div className="w-full h-dvh mx-auto flex flex-col bg-white">
      <PostDeletedToast />
      <div className="px-5 py-2">
        <div className="flex gap-2 overflow-x-auto scrollbar-hide">
          {CATEGORY_TABS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setCategoryTab(tab.value)}
              className={`shrink-0 rounded-[10px] border border-[#dfe2e7] px-3 h-9 text-sm ${
                categoryTab === tab.value
                  ? 'bg-[#3f4651] border-transparent text-white'
                  : 'bg-white text-[#2f343c]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="px-5 pb-2">
        <div className="flex gap-2 overflow-x-auto scrollbar-hide">
          <button
            type="button"
            aria-label="커뮤니티 검색"
            onClick={() => push('/posts/search')}
            className="h-8 shrink-0 flex items-center gap-1 rounded-full bg-[#eff1f4] text-[#2f343c] px-3 text-sm"
          >
            <Search /> 검색
          </button>
          {FILTER_TABS.map((tab) => {
            const selected = filterTab === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                aria-pressed={selected}
                onClick={() => handleFilterTabClick(tab.value)}
                className={`shrink-0 inline-flex h-8 items-center gap-1 rounded-full px-3 text-sm ${tab.value === 'REGION' ? 'flex-row-reverse' : ''} ${selected ? 'bg-[#3f4651] text-white' : 'bg-[#eff1f4] text-[#2f343c]'}`}
              >
                <tab.icon className={selected ? 'brightness-0 invert' : ''} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <p className="mx-4 mb-2 rounded-[10px] bg-[#f8f9fb] py-2.5 text-center text-sm leading-5 text-[#525a66]">
        커뮤니티 글은 고객에게 노출되지 않습니다
      </p>
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="p-5 typo-body-2-regular text-label-info">불러오는 중...</div>
        ) : posts.length === 0 ? (
          <div className="p-5 typo-body-2-regular text-label-info">게시글이 없습니다.</div>
        ) : (
          <div>
            {posts.map((post, index) => (
              <div
                key={post.id}
                ref={hasNextPage && index === observerTargetIndex ? observerRef : undefined}
              >
                <ShampooRoomCard
                  divider={index > 0}
                  post={post}
                  formattedDate={formatDateTime(post.createdAt)}
                  formattedAddress={formatAddress(post.address?.trim() ?? '')}
                  showCategoryLabel={categoryTab === 'ALL'}
                  onClick={() => handlePostClick(post)}
                />
                {shouldShowVideoAd && index === videoAdInsertIndex && (
                  <ShampooRoomVideoAdBanner onPlayClick={handleVideoAdPlayClick} />
                )}
              </div>
            ))}
            {isFetchingNextPage && (
              <div className="p-4 text-center typo-body-2-regular text-label-info">
                불러오는 중...
              </div>
            )}
          </div>
        )}
      </div>

      {regionOpen && <RegionFilterSheet initial={region} close={closeRegion} apply={applyRegion} />}

      <ShampooRoomWritePostButton
        className="fixed right-4 bottom-4"
        onClick={handleWritePostClick}
      />
    </div>
  );
}
