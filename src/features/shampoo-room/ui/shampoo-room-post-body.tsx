import type { ShampooRoomCategory } from '@/entities/shampoo-room';
import { openExternalLinkInApp, type AppSource } from '@/shared/lib/app-bridge';
import { buttonVariants } from '@/shared/ui/button';

type Props = { category: ShampooRoomCategory; content: string; source: AppSource };

function renderEducationLink(text: string, index: number, source: AppSource) {
  if (!/^https?:\/\//i.test(text)) return text;

  // 문장 끝의 문장부호와 링크를 감싼 괄호는 본문에 남긴다.
  let address = text.replace(/[.,!;:。！，]+$/u, '');
  if (address.endsWith(')') && !address.includes('(')) address = address.slice(0, -1);
  if (!/^https?:\/\/[^/\\?#\s]/i.test(address) || address.includes('\\')) return text;

  let url: URL;
  try {
    url = new URL(address);
  } catch {
    return text;
  }
  if (url.username || url.password) return text;

  return (
    <span key={index}>
      <a
        className={buttonVariants({ theme: 'white' })}
        href={url.href}
        onClick={(event) => {
          if (source === 'app' && openExternalLinkInApp(url.href)) event.preventDefault();
        }}
      >
        교육신청
      </a>
      {text.slice(address.length)}
    </span>
  );
}

export default function ShampooRoomPostBody({ category, content, source }: Props) {
  return (
    <p className="mt-3 whitespace-pre-wrap break-words text-base leading-6 text-[#2f343c]">
      {category === 'EDUCATION'
        ? content
            .split(/(https?:\/\/[^\s<>"'“”‘’]+)/gi)
            .map((part, i) => renderEducationLink(part, i, source))
        : content}
    </p>
  );
}
