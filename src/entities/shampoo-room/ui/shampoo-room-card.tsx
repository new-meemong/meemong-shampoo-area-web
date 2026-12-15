import CommentIcon from '@/assets/icons/community-comment.svg';
import EyeIcon from '@/assets/icons/community-eye.svg';
import HeartIcon from '@/assets/icons/community-heart.svg';
import type { ShampooRoomListItem } from '../model/types';

type ShampooRoomCardProps = {
  post: Pick<
    ShampooRoomListItem,
    'title' | 'content' | 'images' | 'category' | 'viewCount' | 'likeCount' | 'commentCount'
  >;
  formattedDate: string;
  formattedAddress: string;
  divider?: boolean;
  showCategoryLabel?: boolean;
  onClick?: () => void;
};

const CATEGORY_LABEL_MAP: Record<ShampooRoomListItem['category'], string> = {
  FREE: '자유글',
  EDUCATION: '교육',
  PRODUCT: '제품',
  MARKET: '사고팔고',
};

export default function ShampooRoomCard({
  post,
  formattedDate,
  formattedAddress,
  divider = false,
  showCategoryLabel = false,
  onClick,
}: ShampooRoomCardProps) {
  const firstImageUrl = post.images[0]?.imageUrl;
  const hasImage = !!firstImageUrl;

  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-left px-5 py-4 block ${divider ? 'shadow-[inset_0_1px_#eff1f4]' : ''}`}
    >
      <div className={`w-full ${hasImage ? 'flex items-start gap-3' : ''}`}>
        <div className="min-w-0 flex-1">
          <div className="text-[13px] leading-5 text-[#99a2ad]">
            {formattedDate} · {formattedAddress || '-'}
          </div>
          <p className="mt-1 text-base font-medium leading-6 text-[#1d2024] truncate">
            {post.title}
          </p>
          <p className="mt-1 text-[15px] leading-[22px] text-[#525a66] truncate">{post.content}</p>
        </div>
        {hasImage && (
          <div className="size-20 shrink-0 overflow-hidden rounded-[6px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={firstImageUrl} alt="게시글 이미지" className="size-full object-cover" />
          </div>
        )}
      </div>
      <div className="mt-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-0.5">
            <HeartIcon className="size-4 fill-label-info" />
            <span className="text-[13px] leading-5 text-[#99a2ad]">{post.likeCount}</span>
          </div>
          <div className="flex items-center gap-0.5">
            <CommentIcon className="size-4 fill-label-info" />
            <span className="text-[13px] leading-5 text-[#99a2ad]">{post.commentCount}</span>
          </div>
          <div className="flex items-center gap-0.5">
            <EyeIcon className="size-4 fill-label-info" />
            <span className="text-[13px] leading-5 text-[#99a2ad]">{post.viewCount}</span>
          </div>
        </div>
        {showCategoryLabel && (
          <span className="rounded-[6px] bg-[#eff1f4] px-1.5 py-0.5 text-xs font-medium leading-[18px] text-[#525a66]">
            {CATEGORY_LABEL_MAP[post.category]}
          </span>
        )}
      </div>
    </button>
  );
}
