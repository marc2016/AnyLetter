import { createContext, useContext, useState, useEffect, ReactNode, useRef } from "react";
import { Draft } from "../models/draft";

export const AUTOSAVE_DEBOUNCE_MS = 2500;
import { Folder } from "../models/Folder";
import { loadAllDrafts, saveDraftFile, deleteDraftFile, loadAllFolders, saveFolderFile, deleteFolderFile } from "../storage/adapter";
import { getCurrentWindow } from '@tauri-apps/api/window';

/** Autosave state of a draft: waiting for the debounce, written, or failed. */
export type DraftSaveState = "pending" | "saved" | "error";

interface DraftContextType {
  drafts: Draft[];
  folders: Folder[];
  addDraft: (draft: Draft) => void;
  updateDraft: (id: string, updates: Partial<Draft>) => void;
  deleteDraft: (id: string) => void;
  addFolder: (folder: Folder) => void;
  updateFolder: (id: string, updates: Partial<Folder>) => void;
  deleteFolder: (id: string) => void;
  isLoading: boolean;
  saveStates: Record<string, DraftSaveState>;
}

const DraftContext = createContext<DraftContextType | undefined>(undefined);

export function DraftProvider({ children }: { children: ReactNode }) {
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [saveStates, setSaveStates] = useState<Record<string, DraftSaveState>>({});
  const setSaveState = (id: string, state: DraftSaveState) =>
    setSaveStates((prev) => (prev[id] === state ? prev : { ...prev, [id]: state }));
  
  const pendingSaves = useRef<{ [id: string]: { timer: ReturnType<typeof setTimeout>, draft: Draft } }>({});

  useEffect(() => {
    Promise.all([loadAllDrafts(), loadAllFolders()])
      .then(([loadedDrafts, loadedFolders]) => {
        setDrafts(loadedDrafts);
        setFolders(loadedFolders);
        setIsLoading(false);
      })
      .catch((err) => {
        console.warn("Failed to load storage data (might be running in web mode)", err);
        setIsLoading(false);
      });

    let unlisten: (() => void) | undefined;
    async function setupCloseHandler() {
      try {
        const appWindow = getCurrentWindow();
        unlisten = await appWindow.onCloseRequested(async (event) => {
          const pendingIds = Object.keys(pendingSaves.current);
          if (pendingIds.length > 0) {
            event.preventDefault(); // Prevent immediate close
            
            // Flush all pending writes
            const promises = pendingIds.map(id => {
              const { timer, draft } = pendingSaves.current[id];
              clearTimeout(timer);
              delete pendingSaves.current[id];
              return saveDraftFile(draft);
            });
            
            await Promise.all(promises);
            await appWindow.destroy(); // Close it safely after flush
          }
        });
      } catch (err) {
        // Ignored if not in Tauri (e.g. browser)
      }
    }
    
    setupCloseHandler();

    return () => {
      if (unlisten) unlisten();
    };
  }, []);

  const addDraft = (draft: Draft) => {
    setDrafts((prev) => [...prev, draft]);
    saveDraftFile(draft).catch((err) => console.warn("Save failed", err));
  };

  const updateDraft = (id: string, updates: Partial<Draft>) => {
    setDrafts((prev) => {
      let updatedDraft: Draft | null = null;
      const next = prev.map((d) => {
        if (d.id === id) {
          updatedDraft = { ...d, ...updates, updatedAt: Date.now() };
          return updatedDraft;
        }
        return d;
      });
      
      if (updatedDraft) {
        if (pendingSaves.current[id]) {
          clearTimeout(pendingSaves.current[id].timer);
        }
        const draftToSave = updatedDraft;
        const timer = setTimeout(() => {
          delete pendingSaves.current[id];
          saveDraftFile(draftToSave)
            .then(() => {
              if (!pendingSaves.current[id]) setSaveState(id, "saved");
            })
            .catch((err) => {
              console.warn("Autosave failed", err);
              setSaveState(id, "error");
            });
        }, AUTOSAVE_DEBOUNCE_MS);
        
        pendingSaves.current[id] = { timer, draft: draftToSave };
      }
      return next;
    });
    setSaveState(id, "pending");
  };

  const deleteDraft = (id: string) => {
    setDrafts((prev) => prev.filter((d) => d.id !== id));
    if (pendingSaves.current[id]) {
      clearTimeout(pendingSaves.current[id].timer);
      delete pendingSaves.current[id];
    }
    deleteDraftFile(id).catch((err) => console.warn("Delete failed", err));
  };

  const addFolder = (folder: Folder) => {
    setFolders((prev) => [...prev, folder]);
    saveFolderFile(folder).catch((err) => console.warn("Folder save failed", err));
  };

  const updateFolder = (id: string, updates: Partial<Folder>) => {
    setFolders((prev) => prev.map((f) => {
      if (f.id === id) {
        const updated = { ...f, ...updates, updatedAt: Date.now() };
        saveFolderFile(updated).catch((err) => console.warn("Folder update failed", err));
        return updated;
      }
      return f;
    }));
  };

  const deleteFolder = (id: string) => {
    setFolders((prev) => prev.filter((f) => f.id !== id));
    deleteFolderFile(id).catch((err) => console.warn("Folder delete failed", err));
  };

  return (
    <DraftContext.Provider value={{ 
      drafts, 
      folders, 
      addDraft, 
      updateDraft, 
      deleteDraft, 
      addFolder, 
      updateFolder, 
      deleteFolder, 
      isLoading,
      saveStates,
    }}>
      {children}
    </DraftContext.Provider>
  );
}

export function useDrafts() {
  const context = useContext(DraftContext);
  if (context === undefined) {
    throw new Error("useDrafts must be used within a DraftProvider");
  }
  return context;
}
