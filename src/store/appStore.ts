import { create } from "zustand";

type AppState = {
  hasSeenOnboarding: boolean;
  hasBypassedProfileSetupPlaceholder: boolean;
  hasCompletedSubjectsSelection: boolean;
  setHasSeenOnboarding: (value: boolean) => void;
  bypassProfileSetupPlaceholder: () => void;
  resetProfileSetupPlaceholderBypass: () => void;
  setHasCompletedSubjectsSelection: (value: boolean) => void;
  resetSubjectsSelection: () => void;
  resetOnboarding: () => void;
};

export const useAppStore = create<AppState>((set) => ({
  hasSeenOnboarding: false,
  hasBypassedProfileSetupPlaceholder: false,
  hasCompletedSubjectsSelection: false,
  setHasSeenOnboarding: (value) =>
    set({
      hasSeenOnboarding: value,
    }),
  bypassProfileSetupPlaceholder: () =>
    set({
      hasBypassedProfileSetupPlaceholder: true,
    }),
  resetProfileSetupPlaceholderBypass: () =>
    set({
      hasBypassedProfileSetupPlaceholder: false,
    }),
  setHasCompletedSubjectsSelection: (value) =>
    set({
      hasCompletedSubjectsSelection: value,
    }),
  resetSubjectsSelection: () =>
    set({
      hasCompletedSubjectsSelection: false,
    }),
  resetOnboarding: () =>
    set({
      hasSeenOnboarding: false,
    }),
  // TODO: Persist onboarding state locally once storage is introduced in the next phase.
}));
