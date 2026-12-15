'use client';

import Close from '@/assets/icons/community-close.svg';
import { useState } from 'react';
import type { SelectedRegion } from '@/shared/lib/auth';
import { Drawer, DrawerContent, DrawerTitle } from '@/shared/ui/drawer';
import { useRouterWithUser } from '@/shared/hooks/use-router-with-user';
import { ALL_OPTION, REGIONS } from '../constants/region';
import useSelectedRegion from '../model/use-selected-region';
import RegionTabs from './components/region-tabs';

type Props = {
  initial: SelectedRegion | null;
  close: () => void;
  apply: (region: SelectedRegion | null) => void;
};

export function RegionFilterSheet({ initial, close, apply }: Props) {
  const [draft, setDraft] = useState<SelectedRegion | null>(
    initial ?? { key: '서울', values: [ALL_OPTION] },
  );
  const key = (draft?.key ?? '서울') as keyof typeof REGIONS;
  const options = [
    ALL_OPTION,
    ...(key === '서울'
      ? REGIONS.서울
      : [...(REGIONS[key] ?? [])].sort((a, b) => a.localeCompare(b, 'ko'))),
  ];
  return (
    <Drawer
      open
      onOpenChange={(open) => {
        if (!open) close();
      }}
    >
      <DrawerContent
        hideHandle
        overlayClassName="bg-[#1d202470]"
        aria-describedby={undefined}
        className="mx-auto max-w-2xl bg-white pb-[env(safe-area-inset-bottom)] data-[vaul-drawer-direction=bottom]:rounded-t-[24px]"
      >
        <div className="mx-auto mt-2.5 h-1 w-[54px] shrink-0 rounded-full bg-[#dfe2e7]" />
        <div className="flex h-[68px] shrink-0 items-center justify-between px-4">
          <DrawerTitle className="text-lg font-semibold text-[#2f343c]">지역</DrawerTitle>
          <button aria-label="닫기" className="grid size-8 place-items-center" onClick={close}>
            <Close />
          </button>
        </div>
        <div className="h-[440px] min-h-0 overflow-hidden">
          <RegionTabs
            regionKey={key}
            selectedRegion={draft}
            regionOptions={options}
            onSelectKey={(key) => setDraft({ key, values: [ALL_OPTION] })}
            onSelectValue={(value) => setDraft({ key, values: [value] })}
          />
        </div>
        <div className="flex gap-[10px] px-4 pt-1">
          <button
            className="h-[52px] w-28 font-semibold rounded-[10px] border border-[#dfe2e7] px-5"
            onClick={() => setDraft(null)}
          >
            초기화
          </button>
          <button
            className="h-[52px] flex-1 rounded-[10px] bg-[#1d2024] font-semibold text-white"
            onClick={() => apply(draft)}
          >
            적용하기
          </button>
        </div>
      </DrawerContent>
    </Drawer>
  );
}

// Preserve the existing route for older app links.
export default function ShampooRoomSelectRegion() {
  const { userSelectedRegionData, setSelectedRegionData } = useSelectedRegion();
  const { back } = useRouterWithUser();
  return (
    <RegionFilterSheet
      key={JSON.stringify(userSelectedRegionData)}
      initial={userSelectedRegionData}
      close={back}
      apply={(region) => {
        setSelectedRegionData(region);
        back();
      }}
    />
  );
}
