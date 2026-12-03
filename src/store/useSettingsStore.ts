import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface SettingsState {
  soundOn: boolean;
  toggleSound: () => void;
}

/** 게임 진행과 무관한 사용자 설정 (게임 저장 데이터와 따로 보관) */
export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      soundOn: true,
      toggleSound: () => set((s) => ({ soundOn: !s.soundOn })),
    }),
    { name: "splendor-settings", storage: createJSONStorage(() => localStorage) },
  ),
);
