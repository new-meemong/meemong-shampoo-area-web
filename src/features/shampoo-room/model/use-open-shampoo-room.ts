'use client';

import { useCallback } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { normalizeSource, openInAppWebView } from '@/shared/lib/app-bridge';
import { useRouterWithUser } from '@/shared/hooks/use-router-with-user';
import { createShampooRoomRead, createShampooRoomView } from '../api';

export function useOpenShampooRoom(origin: 'list' | 'search' = 'list') {
  const { push, source: rawSource } = useRouterWithUser();
  const source = normalizeSource(rawSource);
  const queryClient = useQueryClient();
  const { mutateAsync: markView } = useMutation({
    mutationFn: createShampooRoomView,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shampoo-rooms'] });
    },
  });
  const { mutateAsync: markRead } = useMutation({ mutationFn: createShampooRoomRead });

  return useCallback(
    (post: { id: number }) => {
      // 조회수/읽음 처리는 fire-and-forget으로 실행 (실패해도 페이지 이동에 영향 없음)
      markView(post.id.toString()).catch(() => {});
      markRead(post.id.toString()).catch(() => {});

      if (source === 'app') {
        const opened = openInAppWebView(`/shampoo-area/posts/${post.id}`);
        if (opened) return;
      }

      push(`/posts/${post.id}`, origin === 'search' ? { from: 'search' } : undefined);
    },
    [markRead, markView, push, source, origin],
  );
}
