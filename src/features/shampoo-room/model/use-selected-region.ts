'use client';

import { useEffect, useState } from 'react';

import {
  getUserSelectedRegionData,
  type SelectedRegion,
  updateUserSelectedRegionData,
} from '@/shared/lib/auth';

import { ALL_OPTION } from '../constants/region';

const toAddress = (selectedRegion: SelectedRegion, value: string) => {
  return value === ALL_OPTION || value === selectedRegion.key
    ? selectedRegion.key
    : `${selectedRegion.key} ${value}`;
};

export const convertSelectedRegionToAddresses = (
  selectedRegion: SelectedRegion | null,
): string[] | undefined => {
  if (!selectedRegion || selectedRegion.values.length === 0) {
    return undefined;
  }

  return selectedRegion.values.map((value) => toAddress(selectedRegion, value));
};

export default function useSelectedRegion() {
  const [userSelectedRegionData, setUserSelectedRegionData] = useState<SelectedRegion | null>(null);

  useEffect(() => {
    setUserSelectedRegionData(getUserSelectedRegionData());
  }, []);

  const setSelectedRegionData = (selectedRegion: SelectedRegion | null) => {
    updateUserSelectedRegionData(selectedRegion);
    setUserSelectedRegionData(selectedRegion);
  };

  return { userSelectedRegionData, setSelectedRegionData };
}
