import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useRegisterSW } from "virtual:pwa-register/react";

interface InstallEvent extends Event {
  prompt(): Promise<{ outcome: string }>;
}
interface OfflineState {
  ready: boolean;
  update: boolean;
  applyUpdate: () => Promise<void>;
  canInstall: boolean;
  install: () => Promise<string | undefined>;
}
const OfflineContext = createContext<OfflineState | undefined>(undefined);
export function OfflineProvider({ children }: { children: ReactNode }) {
  const {
    offlineReady: [ready],
    needRefresh: [update],
    updateServiceWorker,
  } = useRegisterSW();
  const [prompt, setPrompt] = useState<InstallEvent>();
  useEffect(() => {
    const listener = (event: Event) => {
      event.preventDefault();
      setPrompt(event as InstallEvent);
    };
    window.addEventListener("beforeinstallprompt", listener);
    return () => window.removeEventListener("beforeinstallprompt", listener);
  }, []);
  return (
    <OfflineContext.Provider
      value={{
        ready,
        update,
        applyUpdate: () => updateServiceWorker(true),
        canInstall: !!prompt,
        async install() {
          if (!prompt) return undefined;
          const { outcome } = await prompt.prompt();
          setPrompt(undefined);
          return outcome;
        },
      }}
    >
      {children}
    </OfflineContext.Provider>
  );
}
export function useOffline() {
  const state = useContext(OfflineContext);
  if (!state) throw new Error("Offline state is unavailable.");
  return state;
}
