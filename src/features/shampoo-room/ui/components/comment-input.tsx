import { useLayoutEffect, type RefObject } from 'react';
import Close from '@/assets/icons/community-close.svg';
import Tick from '@/assets/icons/community-tick.svg';
import Send from '@/assets/icons/community-send.svg';
import SendActive from '@/assets/icons/community-send-active.svg';

type Props = {
  inputRef: RefObject<HTMLTextAreaElement | null>;
  label?: string;
  onCancel: () => void;
  secret?: boolean;
  onSecretChange: (value: boolean) => void;
  value: string;
  onChange: (value: string) => void;
  onCompositionStart: () => void;
  onCompositionEnd: () => void;
  locked: boolean;
  disabled: boolean;
  onSubmit: () => void;
};

export default function CommentInput({
  inputRef,
  label,
  onCancel,
  secret,
  onSecretChange,
  value,
  onChange,
  onCompositionStart,
  onCompositionEnd,
  locked,
  disabled,
  onSubmit,
}: Props) {
  useLayoutEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 88) + 'px';
  }, [inputRef, value]);
  return (
    <div className="shrink-0 border-t border-[#eff1f4] bg-white pb-[env(safe-area-inset-bottom)] text-[13px] leading-5 text-[#525a66]">
      {label && (
        <div className="flex h-10 items-center justify-between bg-[#eff1f4] pr-2 pl-4">
          {label}
          <button
            disabled={locked}
            aria-label="취소"
            className="grid size-8 place-items-center"
            onClick={onCancel}
          >
            <Close />
          </button>
        </div>
      )}
      {secret !== undefined && (
        <label className="ml-auto mr-3 flex h-8 w-fit cursor-pointer items-center gap-1.5 px-1">
          <input
            className="peer sr-only"
            type="checkbox"
            checked={secret}
            disabled={locked}
            onChange={(e) => onSecretChange(e.target.checked)}
          />
          <span className="grid size-5 place-items-center rounded-[6px] border border-[#dfe2e7] bg-[#f8f9fb] peer-checked:border-[#1d2024] peer-checked:bg-[#1d2024] peer-focus-visible:ring-2 peer-checked:[&>svg]:brightness-0 peer-checked:[&>svg]:invert">
            <Tick />
          </span>
          비밀댓글
        </label>
      )}
      <div className="px-3 py-2">
        <div className="flex items-end gap-2 rounded-[20px] border border-[#eff1f4] bg-[#f8f9fb] p-[3px] pl-[15px] focus-within:border-[#dfe2e7]">
          <textarea
            ref={inputRef}
            rows={1}
            readOnly={locked}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onCompositionStart={onCompositionStart}
            onCompositionEnd={onCompositionEnd}
            placeholder="댓글을 입력하세요"
            aria-label="댓글 입력"
            className="my-[5px] min-w-0 flex-1 resize-none bg-transparent text-[15px] leading-[22px] text-[#2f343c] outline-none placeholder:text-[#99a2ad]"
          />
          <button
            aria-label="등록"
            disabled={disabled}
            onClick={onSubmit}
            className="grid size-8 shrink-0 place-items-center rounded-full bg-[#1d2024] disabled:bg-[#eff1f4]"
          >
            {disabled ? <Send className="-rotate-90" /> : <SendActive className="-rotate-90" />}
          </button>
        </div>
      </div>
    </div>
  );
}
