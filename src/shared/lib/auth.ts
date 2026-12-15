import { USER_GUIDE_KEYS, USER_WRITING_CONTENT_KEYS } from '@/shared/constants/local-storage';

import type { User } from '@/entities/user/model/user';

export interface JWTPayload {
  userId: number;
  exp: number;
}

export interface UserGuideData {
  [USER_GUIDE_KEYS.hasSeenCreatePostGuide]: boolean;
}

export type SelectedRegion = {
  key: string;
  values: string[];
};

export type UserWritingContent = {
  [USER_WRITING_CONTENT_KEYS.shampooRoomPost]: unknown;
};

export type UserData = User & UserWritingContent;

const USER_DATA_KEY = 'user_data';
const USER_GUIDE_DATA_KEY_PREFIX = 'user_guide_data_';
const USER_SELECTED_REGION_DATA_KEY_PREFIX = 'user_selected_region_data_';

export const decodeJWTPayload = (token: string): JWTPayload | null => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join(''),
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error('JWT 토큰 디코딩 실패:', error);
    return null;
  }
};

export const getDefaultUserData = (user: User): UserData => {
  return {
    ...user,
    [USER_WRITING_CONTENT_KEYS.shampooRoomPost]: null,
  };
};

export const setUserData = (user: User): void => {
  if (typeof window === 'undefined') return;

  const userData: UserData = getDefaultUserData(user);

  localStorage.setItem(USER_DATA_KEY, JSON.stringify(userData));
};

export const getCurrentUser = (): UserData | null => {
  if (typeof window === 'undefined') return null;

  const userData = localStorage.getItem(USER_DATA_KEY);
  if (!userData) return null;

  try {
    const parsedData = JSON.parse(userData);
    return parsedData;
  } catch (error) {
    console.error('User data 파싱 실패:', error);
    return null;
  }
};

export const updateUserData = (userData: Partial<UserData>): void => {
  const currentUser = getCurrentUser();
  if (!currentUser) return;

  const updatedUser = { ...currentUser, ...userData };
  localStorage.setItem(USER_DATA_KEY, JSON.stringify(updatedUser));
};

const getUserGuideDataKey = (): string => {
  const currentUser = getCurrentUser();
  if (!currentUser) return '';

  return `${USER_GUIDE_DATA_KEY_PREFIX}${currentUser.id}`;
};

const getDefaultUserGuideData = (): UserGuideData => {
  return {
    [USER_GUIDE_KEYS.hasSeenCreatePostGuide]: false,
  };
};

export const getUserGuideData = (): UserGuideData => {
  if (typeof window === 'undefined') return getDefaultUserGuideData();

  const userGuideDataKey = getUserGuideDataKey();

  const userGuideData = localStorage.getItem(userGuideDataKey);
  if (!userGuideData) return getDefaultUserGuideData();
  return JSON.parse(userGuideData);
};

export const updateUserGuideData = (userGuideData: Partial<UserGuideData>): void => {
  const userGuideDataKey = getUserGuideDataKey();

  const currentUserGuideData = getUserGuideData() ?? getDefaultUserGuideData();

  const updatedUserGuideData = { ...currentUserGuideData, ...userGuideData };

  localStorage.setItem(userGuideDataKey, JSON.stringify(updatedUserGuideData));
};

const getUserSelectedRegionDataKey = (): string | null => {
  const currentUser = getCurrentUser();
  if (!currentUser) return null;

  return `${USER_SELECTED_REGION_DATA_KEY_PREFIX}${currentUser.id}`;
};

export const getUserSelectedRegionData = (): SelectedRegion | null => {
  if (typeof window === 'undefined') return null;

  const userSelectedRegionDataKey = getUserSelectedRegionDataKey();
  if (!userSelectedRegionDataKey) return null;
  const userSelectedRegionData = localStorage.getItem(userSelectedRegionDataKey);

  if (!userSelectedRegionData) return null;

  try {
    const parsed = JSON.parse(userSelectedRegionData) as SelectedRegion | null;

    if (!parsed || typeof parsed !== 'object') return null;
    if (typeof parsed.key !== 'string') return null;
    if (!Array.isArray(parsed.values)) return null;

    const first = parsed.values.find((value) => typeof value === 'string' && value.length > 0);
    return first ? { key: parsed.key, values: [first] } : null;
  } catch {
    return null;
  }
};

export const updateUserSelectedRegionData = (selectedRegion: SelectedRegion | null): void => {
  const userSelectedRegionDataKey = getUserSelectedRegionDataKey();
  if (!userSelectedRegionDataKey) {
    if (!selectedRegion && typeof window !== 'undefined') {
      Object.keys(localStorage).forEach((key) => {
        if (key.startsWith(USER_SELECTED_REGION_DATA_KEY_PREFIX)) {
          localStorage.removeItem(key);
        }
      });
    }
    return;
  }

  if (!selectedRegion) {
    localStorage.removeItem(userSelectedRegionDataKey);
    return;
  }

  localStorage.setItem(userSelectedRegionDataKey, JSON.stringify(selectedRegion));
};

export const getToken = (): string | null => {
  const user = getCurrentUser();
  return user?.token || null;
};

export const removeUserData = (): void => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(USER_DATA_KEY);
};

export const logout = (): void => {
  removeUserData();
  // TODO : 서버 로그아웃 요청 필요한지 확인
  if (typeof window !== 'undefined') {
    window.location.href = '/login';
  }
};
