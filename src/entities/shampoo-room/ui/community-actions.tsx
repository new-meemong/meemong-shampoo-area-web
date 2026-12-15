import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/shared/ui/dropdown-menu';
import Dots from '@/assets/icons/community-dots.svg';
import More from '@/assets/icons/community-more.svg';
import Avatar from '@/assets/icons/community-avatar.svg';
import Author from '@/assets/icons/community-author.svg';

export function CommunityAvatar({ post = false }: { post?: boolean }) {
  return (
    <span
      aria-hidden
      className={`grid place-items-center rounded-full bg-[#eff1f4] ${post ? 'size-10' : 'size-8'}`}
    >
      {post ? <Author /> : <Avatar />}
    </span>
  );
}

export function CommunityActions({
  post = false,
  onEdit,
  onDelete,
  disabled,
}: {
  post?: boolean;
  onEdit: () => void;
  onDelete: () => void;
  disabled?: boolean;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={disabled}
        aria-label={post ? '글 더보기' : '댓글 더보기'}
        className={`grid place-items-center ${post ? 'size-10' : 'size-8'}`}
      >
        {post ? <More /> : <Dots />}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="relative z-50 w-[148px] overflow-hidden rounded-[14px] text-[#2f343c] shadow-[0_0_28px_#1d20241f]"
      >
        <DropdownMenuItem
          className="h-[52px] px-5 text-left text-base font-medium focus:bg-[#f8f9fb]"
          onSelect={onEdit}
        >
          수정
        </DropdownMenuItem>
        <DropdownMenuItem
          className="h-[52px] px-5 text-left text-base font-medium focus:bg-[#f8f9fb]"
          onSelect={onDelete}
        >
          삭제
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
