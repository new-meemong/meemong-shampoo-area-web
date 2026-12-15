'use client';

import {
  createShampooRoomComment,
  createShampooRoomLike,
  createShampooRoomRead,
  createShampooRoomView,
  deleteShampooRoom,
  deleteShampooRoomComment,
  deleteShampooRoomLike,
  getShampooRoomComments,
  getShampooRoomDetail,
  updateShampooRoomComment,
} from '../api';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useIntersectionObserver } from '@/shared/hooks/use-intersection-observer';

const viewedPostIds = new Set<string>();
const readPostIds = new Set<string>();

export function useShampooRoomDetail(postId: string, options?: { isSharedView?: boolean }) {
  const isSharedView = options?.isSharedView ?? false;
  const queryClient = useQueryClient();

  const [commentInput, setCommentInput] = useState('');
  const [isCommentComposing, setIsCommentComposing] = useState(false);
  const [isCommentInputLocked, setIsCommentInputLocked] = useState(false);
  const [replyTargetCommentId, setReplyTargetCommentId] = useState<number | null>(null);
  const [editTarget, setEditTarget] = useState<number | null>(null);
  const [isSecretComment, setIsSecretComment] = useState(false);

  const {
    data: detail,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['shampoo-room-detail', postId],
    queryFn: () => getShampooRoomDetail(postId),
  });

  const {
    data: commentsData,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ['shampoo-room-comments', postId],
    queryFn: ({ pageParam }) =>
      getShampooRoomComments(postId, {
        __nextCursor: pageParam,
        __limit: 20,
      }),
    getNextPageParam: (lastPage) => lastPage.__nextCursor,
    initialPageParam: undefined as string | undefined,
  });

  const comments = useMemo(
    () => commentsData?.pages.flatMap((page) => page.dataList) ?? [],
    [commentsData?.pages],
  );

  const replyTarget = comments.find(
    (item) =>
      item.id === replyTargetCommentId &&
      !item.isDeleted &&
      (!item.isSecret || item.isMine || detail?.isMine),
  );
  const canChooseSecret = !editTarget && (!!replyTarget || detail?.isMine === false);

  const cancelComment = useCallback(() => {
    setCommentInput('');
    setReplyTargetCommentId(null);
    setEditTarget(null);
    setIsSecretComment(false);
  }, []);

  // A disappearing target must never turn a reply into a public top-level post.
  useEffect(() => {
    if (replyTargetCommentId !== null && !replyTarget) cancelComment();
    if (
      editTarget !== null &&
      !comments.some(
        (root) =>
          (!root.isDeleted && root.id === editTarget) ||
          root.replies.some((reply) => reply.id === editTarget),
      )
    )
      cancelComment();
  }, [replyTargetCommentId, replyTarget, editTarget, comments, cancelComment]);

  const handleFetchNextPage = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  const observerRef = useIntersectionObserver({
    onIntersect: handleFetchNextPage,
    enabled: !!hasNextPage,
  });

  const observerTargetIndex = comments.length <= 1 ? 0 : comments.length - 2;

  const { mutateAsync: markView } = useMutation({
    mutationFn: createShampooRoomView,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shampoo-rooms'] });
    },
  });
  const { mutateAsync: markRead } = useMutation({ mutationFn: createShampooRoomRead });

  const likeMutation = useMutation({
    mutationFn: async () => {
      if (!detail) return;
      if (detail.isLiked) {
        await deleteShampooRoomLike(postId);
      } else {
        await createShampooRoomLike(postId);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shampoo-room-detail', postId] });
      queryClient.invalidateQueries({ queryKey: ['shampoo-rooms'] });
    },
  });

  const deletePostMutation = useMutation({
    mutationFn: () => deleteShampooRoom(postId),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ['shampoo-room-detail', postId] });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shampoo-rooms'] });
      queryClient.removeQueries({ queryKey: ['shampoo-room-detail', postId] });
    },
  });

  const createCommentMutation = useMutation({
    mutationFn: (payload: { content: string; parentCommentId?: number; isSecret?: boolean }) =>
      createShampooRoomComment(postId, payload),
    onSuccess: () => {
      setCommentInput('');
      setReplyTargetCommentId(null);
      setIsSecretComment(false);
      queryClient.invalidateQueries({ queryKey: ['shampoo-room-comments', postId] });
      queryClient.invalidateQueries({ queryKey: ['shampoo-room-detail', postId] });
      queryClient.invalidateQueries({ queryKey: ['shampoo-rooms'] });
    },
  });

  const updateCommentMutation = useMutation({
    mutationFn: (payload: { id: number; content: string }) =>
      updateShampooRoomComment(postId, payload.id, {
        content: payload.content,
      }),
    onSuccess: () => {
      setEditTarget(null);
      setIsSecretComment(false);
      queryClient.invalidateQueries({ queryKey: ['shampoo-room-comments', postId] });
    },
  });

  const deleteCommentMutation = useMutation({
    mutationFn: (commentId: number) => deleteShampooRoomComment(postId, commentId),
    onSuccess: (_, deletedId) => {
      if (replyTargetCommentId === deletedId || editTarget === deletedId) cancelComment();
      queryClient.invalidateQueries({ queryKey: ['shampoo-room-comments', postId] });
      queryClient.invalidateQueries({ queryKey: ['shampoo-room-detail', postId] });
      queryClient.invalidateQueries({ queryKey: ['shampoo-rooms'] });
    },
  });

  useEffect(() => {
    if (isSharedView) return;
    if (!detail) return;

    const markPostViewAndRead = async () => {
      if (!viewedPostIds.has(postId)) {
        viewedPostIds.add(postId);
        try {
          await markView(postId);
        } catch {
          viewedPostIds.delete(postId);
        }
      }

      if (!detail.isRead && !readPostIds.has(postId)) {
        readPostIds.add(postId);
        try {
          await markRead(postId);
        } catch {
          readPostIds.delete(postId);
        }
      }
    };

    void markPostViewAndRead();
  }, [detail, isSharedView, markRead, markView, postId]);

  const unlockCommentInput = useCallback(() => {
    setTimeout(() => setIsCommentInputLocked(false), 120);
  }, []);

  const handleCommentInputChange = useCallback(
    (value: string) => {
      if (isCommentInputLocked) return;
      setCommentInput(value);
    },
    [isCommentInputLocked],
  );

  const handleCommentCompositionStart = useCallback(() => {
    setIsCommentComposing(true);
  }, []);

  const handleCommentCompositionEnd = useCallback(() => {
    setIsCommentComposing(false);
  }, []);

  const handleCommentSubmit = async () => {
    if (!detail || isSharedView || isCommentInputLocked || isCommentComposing) return;
    if (replyTargetCommentId !== null && !replyTarget) return;

    const trimmed = commentInput.trim();
    if (!trimmed) return;

    const previousInput = commentInput;
    setIsCommentInputLocked(true);
    setCommentInput('');

    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }

    try {
      if (editTarget) {
        await updateCommentMutation.mutateAsync({
          id: editTarget,
          content: trimmed,
        });
        return true;
      }

      await createCommentMutation.mutateAsync({
        content: trimmed,
        ...(replyTargetCommentId ? { parentCommentId: replyTargetCommentId } : {}),
        isSecret: canChooseSecret && isSecretComment,
      });
    } catch {
      setCommentInput(previousInput);
    } finally {
      unlockCommentInput();
    }
  };

  return {
    detail,
    isLoading,
    isError,
    comments,
    hasNextPage,
    fetchNextPage,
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
  };
}
