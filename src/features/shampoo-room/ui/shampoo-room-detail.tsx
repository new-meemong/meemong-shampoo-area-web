'use client';

import {
  getAnonymousDisplayName,
  CommunityActions,
  CommunityAvatar,
  ShampooRoomCommentCard,
  type ShampooRoomCommentReply,
} from '@/entities/shampoo-room';
import { closeAppWebView, normalizeSource } from '@/shared/lib/app-bridge';

import { useRef, useState, useEffect } from 'react';
import { format } from 'date-fns';
import { notifyPostDeleted } from './components/post-deleted-toast';
import CommunityConfirm from './components/community-confirm';
import CommentInput from './components/comment-input';
import LikeIcon from '@/assets/icons/community-like.svg';
import ShampooRoomPostBody from './shampoo-room-post-body';
import CommentIcon from '@/assets/icons/community-chat.svg';
import HeartIcon from '@/assets/icons/mdi_heart.svg';
import { SEARCH_PARAMS } from '@/shared/constants/search-params';
import ShareIcon from '@/assets/icons/community-share.svg';
import { SiteHeader } from '@/shared/ui/site-header';
import { StoreFloatingButton } from '@/shared/ui/store-floating-button';
import useShowImageViewerModal from '@/shared/ui/hooks/use-show-image-viewer-modal';
import { useRouterWithUser } from '@/shared/hooks/use-router-with-user';
import { useSearchParams } from 'next/navigation';
import { useShampooRoomDetail } from '../model/use-shampoo-room-detail';

type ShampooRoomDetailProps = {
  postId: string;
};

const SHAMPOO_ROOM_DETAIL_PAGE_CLASS_NAME = 'w-full h-dvh mx-auto bg-white flex flex-col';

export default function ShampooRoomDetail({ postId }: ShampooRoomDetailProps) {
  const { back, push, replace, userId } = useRouterWithUser();
  const showImageViewerModal = useShowImageViewerModal();
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const [deleting, setDeleting] = useState<'post' | number | null>(null);
  const [edited, setEdited] = useState(false);
  useEffect(() => {
    if (!edited) return;
    const timer = setTimeout(() => setEdited(false), 2000);
    return () => clearTimeout(timer);
  }, [edited]);
  const searchParams = useSearchParams();
  const source = normalizeSource(searchParams.get(SEARCH_PARAMS.SOURCE));
  const fromSearch = searchParams.get('from') === 'search';
  const isSharedView = searchParams.get(SEARCH_PARAMS.VIEW) === 'shared';
  const {
    detail,
    isLoading,
    isError,
    comments,
    hasNextPage,
    isFetchingNextPage,
    observerRef,
    observerTargetIndex,
    likeMutation,
    deletePostMutation,
    createCommentMutation,
    updateCommentMutation,
    deleteCommentMutation,
    commentInput,
    isCommentComposing,
    isCommentInputLocked,
    isSecretComment,
    setIsSecretComment,
    handleCommentInputChange,
    handleCommentCompositionStart,
    handleCommentCompositionEnd,
    setCommentInput,
    replyTarget,
    canChooseSecret,
    cancelComment,
    setReplyTargetCommentId,
    editTarget,
    setEditTarget,
    handleCommentSubmit,
  } = useShampooRoomDetail(postId, { isSharedView });

  const handleShare = async () => {
    const shareUrl = new URL(window.location.origin + window.location.pathname);
    shareUrl.searchParams.set(SEARCH_PARAMS.VIEW, 'shared');
    const shareUrlString = shareUrl.toString();

    if (navigator.share) {
      await navigator.share({ url: shareUrlString, title: detail?.title ?? '커뮤니티 게시글' });
      return;
    }

    await navigator.clipboard.writeText(shareUrlString);
    alert('링크가 복사되었습니다.');
  };

  const getDisplayName = (name: string) => {
    if (!isSharedView) {
      return name;
    }

    return name === '글쓴이' ? '익명' : name;
  };

  if (isLoading || !detail) {
    return (
      <div className={SHAMPOO_ROOM_DETAIL_PAGE_CLASS_NAME}>
        <div className="flex-1 p-5 typo-body-2-regular text-label-info">
          {isError ? '게시글을 불러오지 못했습니다.' : '불러오는 중...'}
        </div>
        {isSharedView && <StoreFloatingButton />}
      </div>
    );
  }

  const handleBackClick = () => {
    if (!fromSearch && source === 'app') {
      const closed = closeAppWebView('close');
      if (closed) return;
    }
    back();
  };

  const handleEditPostClick = () => {
    push(`/posts/edit/${detail.id}`);
  };

  const confirmDelete = () => {
    if (typeof deleting === 'number') {
      deleteCommentMutation.mutate(deleting);
      return;
    }
    if (deleting === 'post')
      deletePostMutation.mutate(undefined, {
        onSuccess: () => {
          notifyPostDeleted(userId);
          if (fromSearch) return back();
          if (source === 'app' && closeAppWebView('close')) return;
          replace('/posts');
        },
      });
  };

  const nameOf = (item: ShampooRoomCommentReply) =>
    getDisplayName(getAnonymousDisplayName(item.user));
  const dateOf = (value: string) => format(new Date(value), 'MM/dd HH:mm');
  const renderComment = (
    item: ShampooRoomCommentReply,
    divider: boolean,
    parent?: ShampooRoomCommentReply,
  ) => (
    <ShampooRoomCommentCard
      key={item.id}
      comment={item}
      name={nameOf(item)}
      formattedDate={dateOf(item.createdAt)}
      reply={!!parent}
      divider={divider}
      // Deleted roots lose isMine, but the server still unmasks replies for their author.
      hidden={
        item.isSecret &&
        !detail.isMine &&
        !item.isMine &&
        !parent?.isMine &&
        (!parent?.isDeleted || item.content === '비밀댓글입니다.')
      }
      disabled={isCommentInputLocked || deleteCommentMutation.isPending}
      onReply={
        isSharedView || parent
          ? undefined
          : () => {
              if (editTarget) cancelComment();
              setReplyTargetCommentId(item.id);
              inputRef.current?.focus();
            }
      }
      onEdit={
        isSharedView
          ? undefined
          : () => {
              setEditTarget(item.id);
              setCommentInput(item.content);
              setIsSecretComment(false);
              setReplyTargetCommentId(null);
              requestAnimationFrame(() => inputRef.current?.focus());
            }
      }
      onDelete={isSharedView ? undefined : () => setDeleting(item.id)}
    />
  );

  const hasCommentInput = commentInput.trim().length > 0;
  const isSubmitDisabled =
    !hasCommentInput ||
    createCommentMutation.isPending ||
    updateCommentMutation.isPending ||
    isCommentComposing ||
    isCommentInputLocked;

  const imageUrls = detail.images.map((image) => image.imageUrl);

  return (
    <div className={SHAMPOO_ROOM_DETAIL_PAGE_CLASS_NAME}>
      <SiteHeader
        title="커뮤니티"
        showBackButton
        onBackClick={handleBackClick}
        rightComponent={
          !isSharedView && detail.isMine ? (
            <CommunityActions
              post
              onEdit={handleEditPostClick}
              onDelete={() => setDeleting('post')}
              disabled={deletePostMutation.isPending}
            />
          ) : null
        }
      />

      <div className="flex-1 overflow-y-auto scrollbar-hide">
        <div className="p-5">
          <div className="flex items-center gap-3">
            <CommunityAvatar post />
            <div>
              <p className="text-base font-semibold leading-6 text-[#2f343c]">
                {getDisplayName(detail.user ? getAnonymousDisplayName(detail.user) : '글쓴이')}
              </p>
              <p className="text-[13px] leading-5 text-[#525a66]">
                {dateOf(detail.createdAt)}
                {detail.isEdited && ' [수정됨]'}
              </p>
            </div>
          </div>
          <h1 className="mt-5 text-xl font-semibold leading-[30px] text-[#2f343c]">
            {detail.title}
          </h1>
          <ShampooRoomPostBody
            category={detail.category}
            content={detail.content}
            source={source}
          />

          {detail.images.length > 0 && (
            <div className="mt-5 flex gap-3 overflow-x-auto scrollbar-hide">
              {detail.images.map((image, index) => (
                <button
                  key={`${image.imageUrl}-${index}`}
                  type="button"
                  className="size-[140px] shrink-0 rounded-[10px] overflow-hidden"
                  onClick={() =>
                    showImageViewerModal({
                      images: imageUrls,
                      initialIndex: index,
                    })
                  }
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={image.imageUrl}
                    alt="게시글 이미지"
                    className="size-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {!isSharedView && (
          <div className="flex h-14 text-sm text-[#525a66]">
            <button
              aria-label={'좋아요 ' + detail.likeCount}
              aria-pressed={detail.isLiked}
              disabled={likeMutation.isPending}
              onClick={() => likeMutation.mutate()}
              className="flex flex-1 items-center justify-center gap-1"
            >
              {detail.isLiked ? <HeartIcon className="size-5 fill-negative-light" /> : <LikeIcon />}
              {detail.likeCount}
            </button>
            <button
              aria-label={'댓글 ' + detail.commentCount}
              className="flex flex-1 items-center justify-center gap-1"
              onClick={() => inputRef.current?.focus()}
            >
              <CommentIcon />
              {detail.commentCount}
            </button>
            <button className="flex flex-1 items-center justify-center gap-1" onClick={handleShare}>
              <ShareIcon />
              공유
            </button>
          </div>
        )}
        <div className="h-1.5 bg-[#f8f9fb]" />
        <div>
          {comments.map((comment, index) => (
            <div
              key={comment.id}
              ref={hasNextPage && index === observerTargetIndex ? observerRef : undefined}
            >
              {renderComment(comment, index > 0)}
              {comment.replies.map((reply) => renderComment(reply, true, comment))}
            </div>
          ))}
          {isFetchingNextPage && (
            <div className="p-4 text-center typo-body-2-regular text-label-info">
              불러오는 중...
            </div>
          )}
          {/* 공유 뷰에서는 하단 고정 스토어 버튼에 마지막 댓글이 가려지지 않도록 여백 확보 */}
          {isSharedView && <div className="h-[calc(140px+env(safe-area-inset-bottom))]" />}
        </div>
      </div>

      {deleting !== null && (
        <CommunityConfirm
          title={
            deleting === 'post' ? '해당 글을 삭제하시겠습니까?' : '해당 댓글을 삭제하시겠습니까?'
          }
          onClose={() => setDeleting(null)}
          onConfirm={confirmDelete}
        />
      )}
      {!isSharedView && (
        <div className="relative shrink-0">
          {edited && (
            <div
              role="status"
              className="absolute inset-x-4 bottom-full mb-3 rounded-[10px] bg-[#656769] px-4 py-3 text-sm font-semibold leading-[22px] text-white"
            >
              수정이 완료되었습니다!
            </div>
          )}
          <CommentInput
            inputRef={inputRef}
            label={
              editTarget
                ? '댓글 수정 중'
                : replyTarget
                  ? nameOf(replyTarget) + '님에게 답글 작성 중'
                  : undefined
            }
            onCancel={cancelComment}
            secret={canChooseSecret ? isSecretComment : undefined}
            onSecretChange={setIsSecretComment}
            value={commentInput}
            onChange={handleCommentInputChange}
            onCompositionStart={handleCommentCompositionStart}
            onCompositionEnd={handleCommentCompositionEnd}
            locked={isCommentInputLocked || deleteCommentMutation.isPending}
            disabled={isSubmitDisabled || deleteCommentMutation.isPending}
            onSubmit={async () => {
              if (await handleCommentSubmit()) setEdited(true);
            }}
          />
        </div>
      )}

      {isSharedView && <StoreFloatingButton />}
    </div>
  );
}
