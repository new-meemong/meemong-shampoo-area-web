import Check from '@/assets/icons/community-check.svg';
import { cn, Separator } from '@/shared';
import type { SelectedRegion } from '@/shared/lib/auth';

import { REGION_KEYS } from '../../constants/region';

function RegionTab({
  label,
  value,
  onChange,
  selected,
  district = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  selected: boolean;
  district?: boolean;
}) {
  return (
    <button
      type="button"
      className={cn(
        'flex w-full items-center justify-between px-4 text-left text-sm',
        district ? 'h-10 text-sm' : 'h-12 text-base',
        selected ? 'font-semibold text-[#2f343c]' : 'text-[#525a66]',
        selected && !district && 'bg-[#f8f9fb]',
      )}
      aria-pressed={selected}
      onClick={() => onChange(value)}
    >
      {label}
      {district && selected && <Check aria-hidden />}
    </button>
  );
}

type RegionTabsProps = {
  regionKey: string;
  regionOptions: string[];
  selectedRegion: SelectedRegion | null;
  onSelectKey: (key: string) => void;
  onSelectValue: (value: string) => void;
};

export default function RegionTabs({
  regionKey,
  regionOptions,
  selectedRegion,
  onSelectKey,
  onSelectValue,
}: RegionTabsProps) {
  return (
    <div className="h-full">
      <div className="flex h-full">
        <div className="w-28 shrink-0 overflow-y-auto scrollbar-hide">
          {REGION_KEYS.map((region) => (
            <RegionTab
              key={region}
              label={region}
              value={region}
              onChange={onSelectKey}
              selected={regionKey === region}
            />
          ))}
        </div>
        <Separator orientation="vertical" />
        <div className="flex-1 overflow-y-auto scrollbar-hide">
          {regionOptions.map((value, index) => (
            <RegionTab
              district
              key={value}
              label={index === 0 ? `${regionKey} ${value}` : value}
              value={value}
              onChange={onSelectValue}
              selected={selectedRegion?.values.includes(value) ?? false}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
