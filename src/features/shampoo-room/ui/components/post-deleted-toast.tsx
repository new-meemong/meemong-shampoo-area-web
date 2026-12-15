import { useEffect, useState } from 'react';
import { useRouterWithUser } from '@/shared/hooks/use-router-with-user';

// The app opens detail in another webview. Consume the signal only on the returning surface.
const key = (userId: string) => 'community-post-deleted-' + userId;

export function notifyPostDeleted(userId: string | null) {
  if (!userId) return;
  try {
    localStorage.setItem(key(userId), String(Date.now()));
  } catch {
    // Storage may be disabled. The completed deletion must still close the detail.
  }
}

export default function PostDeletedToast() {
  const { userId } = useRouterWithUser();
  const [shownAt, setShownAt] = useState<number | null>(null);
  useEffect(() => {
    if (shownAt === null) return;
    const timer = window.setTimeout(() => setShownAt(null), 2000);
    return () => window.clearTimeout(timer);
  }, [shownAt]);
  useEffect(() => {
    if (!userId) return;
    const consume = () => {
      if (document.hidden) return;
      try {
        const timestamp = localStorage.getItem(key(userId));
        if (!timestamp) return;
        localStorage.removeItem(key(userId));
        if (Date.now() - Number(timestamp) > 10000) return;
        setShownAt(Date.now());
      } catch {
        return;
      }
    };
    consume();
    document.addEventListener('visibilitychange', consume);
    window.addEventListener('storage', consume);
    return () => {
      document.removeEventListener('visibilitychange', consume);
      window.removeEventListener('storage', consume);
    };
  }, [userId]);
  return shownAt !== null ? (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-4 bottom-[72px] z-10 rounded-[10px] bg-[#1d2024ad] px-4 py-3 text-sm font-semibold leading-[22px] text-white"
    >
      게시글이 삭제되었습니다
    </div>
  ) : null;
}
