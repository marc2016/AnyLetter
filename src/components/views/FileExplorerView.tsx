import { useState, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ContextMenu } from 'primereact/contextmenu';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { Toast } from 'primereact/toast';
import { confirmDialog } from 'primereact/confirmdialog';
import { useDrafts } from '../../context/DraftContext';
import { ExplorerActionBar, ExplorerViewMode } from '../explorer/ExplorerActionBar';
import { FolderRow, FolderTile, LetterCard, LetterRow } from '../explorer/ExplorerItems';
import { useShellNavigation } from '../../context/ShellNavigationContext';
import { Folder } from '../../models/Folder';
import { htmlToPlainText } from '../../utils/htmlToPlainText';
import { formatRelativeDate, summarizeRecipient, truncateText } from '../../utils/letterSummary';

const VIEW_MODE_STORAGE_KEY = 'app.explorerView';

function readViewMode(): ExplorerViewMode {
  try {
    return localStorage.getItem(VIEW_MODE_STORAGE_KEY) === 'list' ? 'list' : 'grid';
  } catch {
    return 'grid';
  }
}

export function FileExplorerView() {
  const { t, i18n } = useTranslation(['explorer', 'common']);
  const { drafts, folders, deleteDraft, addFolder, deleteFolder, updateFolder, updateDraft } = useDrafts();
  const navigate = useNavigate();
  const { explorerFolderId: currentFolderId, setExplorerFolderId: setCurrentFolderId } =
    useShellNavigation();
  const toast = useRef<Toast>(null);
  const cm = useRef<ContextMenu>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortKey, setSortKey] = useState('updatedAt');
  const [viewMode, setViewModeState] = useState<ExplorerViewMode>(readViewMode);

  const setViewMode = (mode: ExplorerViewMode) => {
    setViewModeState(mode);
    try {
      localStorage.setItem(VIEW_MODE_STORAGE_KEY, mode);
    } catch {
      // Ignore: the choice then only lasts for this session.
    }
  };
  
  const [selectedItem, setSelectedItem] = useState<{ id: string, type: 'file' | 'folder' } | null>(null);
  const [isRenameDialogVisible, setIsRenameDialogVisible] = useState(false);
  const [isMoveDialogVisible, setIsMoveDialogVisible] = useState(false);
  const [newName, setNewName] = useState('');
  const [targetFolderId, setTargetFolderId] = useState<string | null>(null);

  const untitledLabel = t('defaults.untitledLetter');

  const currentContent = useMemo(() => {
    let filteredFolders = folders.filter(f => f.parentId === currentFolderId);
    let filteredDrafts = drafts.filter(d => d.parentId === currentFolderId);

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filteredFolders = folders.filter(f => f.name.toLowerCase().includes(q));
      filteredDrafts = drafts.filter(d => d.subject.toLowerCase().includes(q) || d.recipient.toLowerCase().includes(q));
    }

    const sortedFolders = [...filteredFolders].sort((a, b) => {
      if (sortKey === 'name') return a.name.localeCompare(b.name);
      return b.updatedAt - a.updatedAt;
    });

    const sortedDrafts = [...filteredDrafts].sort((a, b) => {
      if (sortKey === 'name') {
        return (a.subject || untitledLabel).localeCompare(b.subject || untitledLabel);
      }
      return b.updatedAt - a.updatedAt;
    });

    return { folders: sortedFolders, drafts: sortedDrafts };
  }, [folders, drafts, currentFolderId, searchQuery, sortKey, untitledLabel]);

  const handleItemClick = (id: string, type: 'file' | 'folder') => {
    if (type === 'folder') {
      setCurrentFolderId(id);
    } else {
      navigate(`/letters/${id}`);
    }
  };

  const handleContextMenu = (e: React.MouseEvent, id: string, type: 'file' | 'folder') => {
    setSelectedItem({ id, type });
    cm.current?.show(e);
  };

  const menuItems = useMemo(() => [
    { 
      label: t('contextRename'), 
      icon: 'pi pi-pencil', 
      command: () => {
        const item = selectedItem?.type === 'folder' 
          ? folders.find(f => f.id === selectedItem.id)
          : drafts.find(d => d.id === selectedItem?.id);
        setNewName(selectedItem?.type === 'folder' ? (item as Folder).name : (item as { subject?: string })?.subject || untitledLabel);
        setIsRenameDialogVisible(true);
      }
    },
    {
      label: t('contextMove'),
      icon: 'pi pi-external-link',
      command: () => {
        setTargetFolderId(null);
        setIsMoveDialogVisible(true);
      }
    },
    { 
      label: t('contextDelete'), 
      icon: 'pi pi-trash', 
      className: 'text-red-500',
      command: () => confirmDeletion()
    }
  ], [t, selectedItem, folders, drafts, untitledLabel]);

  const confirmDeletion = () => {
    const typeLabel = selectedItem?.type === 'folder' ? t('typeFolder') : t('typeFile');
    confirmDialog({
      message: t('confirmDeleteMessage', { type: typeLabel }),
      header: t('confirmDeleteHeader'),
      icon: 'pi pi-exclamation-triangle',
      acceptClassName: 'p-button-danger',
      accept: () => {
        if (selectedItem?.type === 'folder') {
          deleteFolder(selectedItem.id);
        } else if (selectedItem?.id) {
          deleteDraft(selectedItem.id);
        }
        toast.current?.show({ severity: 'success', summary: t('toastDeletedSummary'), detail: t('toastDeletedDetail'), life: 3000 });
      }
    });
  };

  const handleRename = () => {
    if (!newName.trim()) return;
    if (selectedItem?.type === 'folder') {
      updateFolder(selectedItem.id, { name: newName });
    } else if (selectedItem?.id) {
      updateDraft(selectedItem.id, { subject: newName });
    }
    setIsRenameDialogVisible(false);
    toast.current?.show({ severity: 'success', summary: t('toastRenamedSummary'), detail: t('toastRenamedDetail'), life: 3000 });
  };

  const handleMove = () => {
    if (!selectedItem) return;
    
    if (selectedItem.type === 'folder' && selectedItem.id === targetFolderId) {
      toast.current?.show({ severity: 'error', summary: t('toastErrorSummary'), detail: t('toastMoveIntoSelf'), life: 3000 });
      return;
    }

    if (selectedItem.type === 'folder') {
      updateFolder(selectedItem.id, { parentId: targetFolderId });
    } else {
      updateDraft(selectedItem.id, { parentId: targetFolderId });
    }
    
    setIsMoveDialogVisible(false);
    toast.current?.show({ severity: 'success', summary: t('toastMovedSummary'), detail: t('toastMovedDetail'), life: 3000 });
  };

  const handleNewFolder = () => {
    const folder: Folder = {
      id: crypto.randomUUID(),
      name: t('defaults.newFolder'),
      parentId: currentFolderId,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    addFolder(folder);
  };

  const handleNewLetter = () => {
    navigate('/new', { state: { parentId: currentFolderId } });
  };

  const currentFolder = folders.find(f => f.id === currentFolderId);
  const heading = searchQuery
    ? t('searchResultsFor', { query: searchQuery })
    : currentFolder?.name ?? t('allLetters');
  const summaryLine = [
    t('letterCount', { count: currentContent.drafts.length }),
    ...(currentContent.folders.length ? [t('folderCount', { count: currentContent.folders.length })] : []),
  ].join(' · ');
  const isEmpty = currentContent.folders.length === 0 && currentContent.drafts.length === 0;

  const folderItems = currentContent.folders.map(folder => ({
    id: folder.id,
    name: folder.name,
    itemCount:
      drafts.filter(d => d.parentId === folder.id).length +
      folders.filter(f => f.parentId === folder.id).length,
    onOpen: () => handleItemClick(folder.id, 'folder'),
    onContextMenu: (e: React.MouseEvent) => handleContextMenu(e, folder.id, 'folder'),
  }));

  const letterItems = currentContent.drafts.map(draft => {
    const subject = draft.subject.trim();
    return {
      id: draft.id,
      title: subject || untitledLabel,
      untitled: !subject,
      subject,
      recipient: summarizeRecipient(draft.recipient) || t('defaults.noRecipient'),
      snippet: truncateText(htmlToPlainText(draft.content || draft.body || ''), 140),
      dateLabel: formatRelativeDate(draft.updatedAt, t as never, i18n.language),
      onOpen: () => handleItemClick(draft.id, 'file'),
      onContextMenu: (e: React.MouseEvent) => handleContextMenu(e, draft.id, 'file'),
    };
  });

  return (
    <div className="explorer-page">
      <Toast ref={toast} />
      <ContextMenu model={menuItems} ref={cm} />
      
      <div className="explorer-header">
        <div className="explorer-heading">
          <h1 className="explorer-title">{heading}</h1>
          <p className="explorer-subtitle">{summaryLine}</p>
        </div>
        <ExplorerActionBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          sortKey={sortKey}
          onSortChange={setSortKey}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          onNewFolder={handleNewFolder}
          onNewLetter={handleNewLetter}
        />
      </div>

      {isEmpty ? (
        <div className="explorer-empty">
          <span className="explorer-empty-icon" aria-hidden>
            <i className={`pi ${searchQuery ? 'pi-search' : 'pi-envelope'}`} />
          </span>
          <h2 className="explorer-empty-title">{searchQuery ? t('noResults') : t('emptyFolder')}</h2>
          {!searchQuery && (
            <>
              <p className="explorer-empty-text">{t('emptyFolderHint')}</p>
              <div className="flex gap-2 mt-2">
                <Button label={t('writeFirstLetter')} icon="pi pi-plus" onClick={handleNewLetter} />
                <Button label={t('newFolder')} icon="pi pi-folder-plus" onClick={handleNewFolder} outlined severity="secondary" />
              </div>
            </>
          )}
        </div>
      ) : viewMode === 'grid' ? (
        <>
          {folderItems.length > 0 && (
            <section className="explorer-section" aria-label={t('sectionFolders')}>
              <h2 className="explorer-section-title">{t('sectionFolders')}</h2>
              <div className="folder-grid">
                {folderItems.map((f) => (
                  <FolderTile key={f.id} {...f} />
                ))}
              </div>
            </section>
          )}
          {letterItems.length > 0 && (
            <section className="explorer-section" aria-label={t('sectionLetters')}>
              <h2 className="explorer-section-title">{t('sectionLetters')}</h2>
              <div className="letter-grid">
                {letterItems.map((l) => (
                  <LetterCard key={l.id} {...l} />
                ))}
              </div>
            </section>
          )}
        </>
      ) : (
        <div className="explorer-list" role="list">
          <div className="explorer-row is-header" aria-hidden>
            <span />
            <span>{t('columnSubject')}</span>
            <span>{t('columnRecipient')}</span>
            <span>{t('columnChanged')}</span>
          </div>
          {folderItems.map((f) => (
            <div role="listitem" key={f.id}>
              <FolderRow {...f} />
            </div>
          ))}
          {letterItems.map((l) => (
            <div role="listitem" key={l.id}>
              <LetterRow {...l} />
            </div>
          ))}
        </div>
      )}

      <Dialog 
        header={t('renameItem')} 
        visible={isRenameDialogVisible} 
        style={{ width: '350px' }} 
        onHide={() => setIsRenameDialogVisible(false)}
        footer={
          <div>
            <Button label={t('cancel', { ns: 'common' })} onClick={() => setIsRenameDialogVisible(false)} className="p-button-text" />
            <Button label={t('rename', { ns: 'common' })} onClick={handleRename} autoFocus />
          </div>
        }
      >
        <div className="pt-2">
          <label htmlFor="rename" className="block mb-2 font-semibold text-sm">{t('newName')}</label>
          <InputText 
            id="rename" 
            value={newName} 
            onChange={(e) => setNewName(e.target.value)} 
            className="w-full" 
            autoFocus
            onKeyDown={(e) => e.key === 'Enter' && handleRename()}
          />
        </div>
      </Dialog>

      <Dialog 
        header={t('moveToFolder')} 
        visible={isMoveDialogVisible} 
        style={{ width: '400px' }} 
        onHide={() => setIsMoveDialogVisible(false)}
        footer={
          <div>
            <Button label={t('cancel', { ns: 'common' })} onClick={() => setIsMoveDialogVisible(false)} className="p-button-text" />
            <Button label={t('move', { ns: 'common' })} onClick={handleMove} />
          </div>
        }
      >
        <div className="pt-2">
          <label className="block mb-2 font-semibold text-sm">{t('selectDestination')}</label>
          <div className="flex flex-column gap-2 max-h-15rem overflow-y-auto border-1 surface-border border-round p-2">
            <div 
              className={`p-2 cursor-pointer border-round hover:surface-hover ${targetFolderId === null ? 'surface-200' : ''}`}
              onClick={() => setTargetFolderId(null)}
            >
              <i className="pi pi-home mr-2 text-primary"></i> {t('homeRoot')}
            </div>
            {folders
              .filter(f => f.id !== selectedItem?.id)
              .map(f => (
              <div 
                key={f.id}
                className={`p-2 cursor-pointer border-round hover:surface-hover ${targetFolderId === f.id ? 'surface-200' : ''}`}
                onClick={() => setTargetFolderId(f.id)}
              >
                <i className="pi pi-folder mr-2 text-primary"></i> {f.name}
              </div>
            ))}
          </div>
        </div>
      </Dialog>
    </div>
  );
}
