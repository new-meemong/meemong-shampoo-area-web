import { Dialog, DialogContent, DialogTitle, DialogClose } from '@/shared/ui/dialog';

export default function CommunityConfirm({
  title,
  onClose,
  onConfirm,
}: {
  title: string;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent
        overlayClassName="bg-[#1d202470]"
        aria-describedby={undefined}
        showCloseButton={false}
        className="w-[280px] rounded-[16px] bg-white p-6 text-[#2f343c]"
      >
        <DialogTitle className="text-center text-base font-semibold leading-6">{title}</DialogTitle>
        <div className="flex gap-2 text-sm font-semibold">
          <DialogClose className="h-10 flex-1 rounded-[10px] border border-[#dfe2e7]">
            취소
          </DialogClose>
          <button
            className="h-10 flex-1 rounded-[10px] bg-[#1d2024] text-white"
            onClick={() => {
              onClose();
              onConfirm();
            }}
          >
            확인
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
