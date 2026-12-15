import React, { useMemo, useState } from 'react';
import { useGameStore } from '../state/useGameStore.js';
import { Sheet } from './ui.jsx';
import {
  SAMPLE_CLASSMATE_SNAPSHOT,
  NOTE_MAX,
  buildVisitUrl,
  decodeVisitSnapshot,
} from '../utils/shareCode.js';

const NOTE_IDEAS = ['Come and see my garden!', 'Can you beat my question?', 'Good luck for the exam!'];

export default function ShareBackupModal() {
  const store = useGameStore();
  const {
    activeModal,
    closeModal,
    enterVisitMode,
    visitNote,
    setVisitNote,
    exportSaveJson,
    importSaveJson,
    resetProgress,
    showActionToast,
  } = store;

  const [tab, setTab] = useState('visit');
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [pasteUrl, setPasteUrl] = useState('');
  const [pasteError, setPasteError] = useState('');
  const [importText, setImportText] = useState('');
  const [importMsg, setImportMsg] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const myShareUrl = useMemo(() => {
    if (activeModal !== 'share') return '';
    return buildVisitUrl(store);
  }, [activeModal, store]);

  if (activeModal !== 'share') return null;

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(myShareUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
      showActionToast('Link copied.');
    } catch {
      showActionToast('Your browser blocked copying. Select the link and copy it yourself.');
    }
  };

  const handleOpenPastedPlot = (e) => {
    e.preventDefault();
    const decoded = decodeVisitSnapshot(pasteUrl);
    if (!decoded) {
      setPasteError('That link is incomplete. Ask your classmate to copy it again.');
      return;
    }
    setPasteError('');
    setPasteUrl('');
    enterVisitMode(decoded);
    showActionToast(`You’re at ${decoded.studentName}’s place.`);
  };

  const handleDownloadJson = () => {
    const json = exportSaveJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cozy-be-studio-${store.studentName.toLowerCase().replace(/\s+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showActionToast('Backup saved to your downloads.');
  };

  const handleImportSubmit = () => {
    const res = importSaveJson(importText);
    if (res.ok) {
      setImportMsg('');
      setImportText('');
      showActionToast('Backup restored.');
    } else {
      setImportMsg('That isn’t a backup from this game. Pick the .json file you saved.');
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const res = importSaveJson(reader.result);
        if (res.ok) {
          showActionToast('Backup restored.');
        } else {
          setImportMsg('That isn’t a backup from this game. Pick the .json file you saved.');
        }
      }
    };
    reader.readAsText(file);
  };

  return (
    <Sheet label="Visit and back up" title={tab === 'visit' ? 'Visit a classmate' : 'Back up your game'} onClose={closeModal} closeId="btn-close-share" width="max-w-[640px]">
      <div className="scroll-row gap-1 px-4 pb-3 sm:px-6" role="tablist" aria-label="Visit and back up">
        {[
          ['visit', 'Visit'],
          ['backup', 'Back up'],
        ].map(([id, label]) => (
          <button key={id} id={`tab-share-${id}`} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className="tab">
            {label}
          </button>
        ))}
      </div>

      <div className="space-y-8 overflow-y-auto border-t-2 border-mist px-5 py-6 sm:px-7">
        {tab === 'visit' ? (
          <>
            <section>
              <h3 className="text-xl">Invite classmates to yours</h3>
              <p className="mt-1 text-ink-soft">
                Send them this link. They can look around but can’t change anything. Copy a fresh one after you
                redecorate or change your message.
              </p>
              <label className="mt-4 block">
                <span className="font-display font-semibold">Your message to visitors</span>
                <input
                  id="input-visit-note"
                  type="text"
                  maxLength={NOTE_MAX}
                  value={visitNote || ''}
                  onChange={(e) => setVisitNote(e.target.value)}
                  placeholder="Welcome to my place! Have a look around."
                  className="field mt-1"
                />
              </label>
              <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Message ideas">
                {NOTE_IDEAS.map((idea) => (
                  <button key={idea} type="button" aria-pressed={visitNote === idea} onClick={() => setVisitNote(idea)} className="choice min-h-11 px-3 text-[15px]">
                    {idea}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-[15px] text-ink-soft">
                Your character says this. Anyone with the link can read it, so leave out personal details.
              </p>
              <div className="mt-4 flex gap-2">
                <input id="input-share-url" aria-label="Your visit link" type="text" readOnly value={myShareUrl} onFocus={(e) => e.target.select()} className="field" />
                <button id="btn-copy-share-url" type="button" onClick={handleCopyUrl} className="btn btn-go shrink-0">
                  {copiedUrl ? 'Copied' : 'Copy link'}
                </button>
              </div>
            </section>

            <section>
              <h3 className="text-xl">Go to theirs</h3>
              <form onSubmit={handleOpenPastedPlot} className="mt-3 flex gap-2">
                <input
                  id="input-paste-visit"
                  aria-label="Classmate’s link"
                  type="text"
                  value={pasteUrl}
                  onChange={(e) => {
                    setPasteUrl(e.target.value);
                    setPasteError('');
                  }}
                  placeholder="Paste their link"
                  className="field"
                />
                <button id="btn-visit-pasted" type="submit" className="btn btn-go shrink-0">
                  Visit
                </button>
              </form>
              {pasteError && <p role="alert" className="mt-2 font-semibold text-coral">{pasteError}</p>}
              <button
                id="btn-visit-sample-classmate"
                type="button"
                onClick={() => {
                  enterVisitMode(SAMPLE_CLASSMATE_SNAPSHOT);
                  showActionToast('You’re at Maya’s place.');
                }}
                className="btn btn-quiet mt-3"
              >
                No link yet? Visit Maya’s sample garden
              </button>
            </section>
          </>
        ) : (
          <>
            <section>
              <h3 className="text-xl">Save a copy</h3>
              <p className="mt-1 text-ink-soft">
                Your game saves itself in this browser. Keep a backup to move to another computer, or in case the browser is cleared.
              </p>
              <button id="btn-download-save" type="button" onClick={handleDownloadJson} className="btn btn-go mt-3">
                Download backup
              </button>
            </section>

            <section>
              <h3 className="text-xl">Restore a backup</h3>
              <p className="mt-1 text-ink-soft">This replaces the game in this browser.</p>
              <label className="btn btn-quiet mt-3 cursor-pointer has-focus-visible:outline-3 has-focus-visible:outline-ink">
                Choose a backup file
                <input type="file" accept=".json,application/json" onChange={handleFileUpload} className="sr-only" />
              </label>
              <details className="mt-3">
                <summary className="flex min-h-11 cursor-pointer items-center font-semibold text-sea-deep underline underline-offset-4">
                  Or paste the backup text
                </summary>
                <textarea
                  rows={4}
                  aria-label="Backup text"
                  value={importText}
                  onChange={(e) => {
                    setImportText(e.target.value);
                    setImportMsg('');
                  }}
                  className="field py-2"
                />
                <button type="button" disabled={!importText.trim()} onClick={handleImportSubmit} className="btn btn-quiet mt-2">
                  Restore from text
                </button>
              </details>
              {importMsg && <p role="alert" className="mt-2 font-semibold text-coral">{importMsg}</p>}
            </section>

            <section>
              <h3 className="text-xl">Start again</h3>
              {confirmReset ? (
                <div className="mt-2 rounded-2xl bg-coral-pale p-4">
                  <p className="font-semibold">This deletes your Coins, trophies, plants and study progress. You can’t undo it.</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" onClick={() => setConfirmReset(false)} className="btn bg-white">
                      Keep my game
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        resetProgress();
                        setConfirmReset(false);
                        showActionToast('New game started.');
                      }}
                      className="btn bg-coral text-white"
                    >
                      Delete and start again
                    </button>
                  </div>
                </div>
              ) : (
                <button type="button" onClick={() => setConfirmReset(true)} className="btn btn-quiet mt-3">
                  Start a new game
                </button>
              )}
            </section>
          </>
        )}
      </div>
    </Sheet>
  );
}
