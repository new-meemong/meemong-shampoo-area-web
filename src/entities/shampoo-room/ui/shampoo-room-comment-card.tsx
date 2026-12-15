import Lock from '@/assets/icons/community-lock.svg';
import Reply from '@/assets/icons/community-reply.svg';
import { CommunityActions, CommunityAvatar } from './community-actions';
import type { ShampooRoomCommentReply } from '../model/types';

type Props = {
  comment: ShampooRoomCommentReply;
  name: string;
  formattedDate: string;
  reply?: boolean;
  hidden: boolean;
  divider: boolean;
  disabled: boolean;
  onReply?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
};

export default function ShampooRoomCommentCard({
  comment,
  name,
  formattedDate,
  reply,
  hidden,
  divider,
  disabled,
  onReply,
  onEdit,
  onDelete,
}: Props) {
  const date = (
    <time
      dateTime={comment.createdAt}
      className="text-xs font-medium leading-[18px] text-[#99a2ad]"
    >
      {formattedDate}
      {!comment.isDeleted && !hidden && comment.isEdited && ' [수정됨]'}
    </time>
  );
  return (
    <article
      className={`flex items-start gap-2 px-5 py-4 text-sm leading-5 text-[#2f343c] ${reply ? 'bg-[#f8f9fb]' : 'bg-white'} ${divider ? 'shadow-[inset_0_1px_#eff1f4]' : ''}`}
    >
      {reply && <Reply aria-label="답글" className="shrink-0 rotate-180" />}
      {comment.isDeleted || hidden ? (
        <div className="flex flex-1 items-center justify-between text-[#99a2ad]">
          {comment.isDeleted ? (
            <span>삭제된 댓글입니다</span>
          ) : (
            <span className="flex items-center gap-0.5">
              비밀댓글입니다
              <Lock />
            </span>
          )}
          {date}
        </div>
      ) : (
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <CommunityAvatar />
            <span
              className={`flex flex-1 items-center gap-0.5 text-[13px] font-semibold ${comment.isMine ? 'text-[#009de6]' : ''}`}
            >
              {name}
              {comment.isSecret && <Lock aria-label="비밀댓글" />}
            </span>
            {onReply && (
              <button
                className="h-8 px-1 text-[15px] font-medium tracking-[-0.015em] text-[#444]"
                disabled={disabled}
                onClick={onReply}
              >
                답글달기
              </button>
            )}
            {comment.isMine && onEdit && onDelete && (
              <CommunityActions disabled={disabled} onEdit={onEdit} onDelete={onDelete} />
            )}
          </div>
          <p className="mt-2 mb-1 whitespace-pre-wrap break-words">{comment.content}</p>
          <div className="flex">{date}</div>
        </div>
      )}
    </article>
  );
}
