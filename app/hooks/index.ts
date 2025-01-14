export const useIsElectron = () => {
  if (navigator.userAgent.includes("Electron")) {
    return true;
  }

  return false;
};

export * from "./useAuth";
export * from "./useTheme";
