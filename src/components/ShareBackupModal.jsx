import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  RotateCcw,
  Share2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { useGameStore } from '../state/useGameStore.js';
import {
  SAMPLE_CLASSMATE_SNAPSHOT,
  buildVisitUrl,
  decodeVisitSnapshot,
} from '../utils/shareCode.js';

export default function ShareBackupModal() {
  const store = useGameStore();
  const {
    activeModal,
    closeModal,
    enterVisitMode,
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
      showActionToast('Copied Visit Link to clipboard!');
    } catch {
      showActionToast('Select and copy the URL manually from the text box.');
    }
  };

  const handleOpenPastedPlot = (e) => {
    e.preventDefault();
    const decoded = decodeVisitSnapshot(pasteUrl);
    if (!decoded) {
      setPasteError('Invalid or corrupted visit link / snapshot code.');
      return;
    }
    setPasteError('');
    setPasteUrl('');
    enterVisitMode(decoded);
    showActionToast(`Entered ${decoded.studentName}'s plot!`);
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
    showActionToast('Downloaded save backup JSON!');
  };

  const handleImportSubmit = () => {
    const res = importSaveJson(importText);
    if (res.ok) {
      setImportMsg('');
      setImportText('');
      showActionToast('Save file restored successfully!');
    } else {
      setImportMsg(res.reason);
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
          showActionToast('Save file restored from upload!');
        } else {
          setImportMsg(res.reason);
        }
      }
    };
    reader.readAsText(file);
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-3 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Visit Link and Save Backup"
    >
      <div className="cozy-panel flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-[#E3D3BA] bg-sky-50 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-600 text-white shadow-sm">
              <Share2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-[#2D2A26]">
                Classmate Visits & Save Backup
              </h2>
              <p className="text-xs font-semibold text-[#5E6A75]">
                Zero-backend compressed plot sharing (`lz-string`) + portable JSON save export
              </p>
            </div>
          </div>

          <button
            id="btn-close-share"
            type="button"
            onClick={closeModal}
            className="rounded-xl border border-[#CBD5E1] bg-white p-2 text-[#475569] hover:bg-slate-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-[#E6D7C1] bg-[#FAF4E8] px-5 py-2.5">
          <button
            type="button"
            onClick={() => setTab('visit')}
            className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold ${
              tab === 'visit' ? 'bg-sky-600 text-white' : 'bg-white text-[#5C442E]'
            }`}
          >
            <Users className="h-4 w-4" />
            <span>Classmate Plot Visits</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('backup')}
            className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold ${
              tab === 'backup' ? 'bg-[#8C5E3C] text-white' : 'bg-white text-[#5C442E]'
            }`}
          >
            <Download className="h-4 w-4" />
            <span>Export / Import Save</span>
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto p-5 space-y-5">
          {tab === 'visit' ? (
            <>
              <div className="rounded-2xl border border-[#E6D7C1] bg-white p-4">
                <h3 className="font-display text-sm font-bold text-[#2D2A26]">
                  1. Your Shareable Plot Visit Link
                </h3>
                <p className="mt-0.5 text-xs font-semibold text-[#6E6356]">
                  Classmates opening this URL can tour your cottage, garden, outfit & trophies in read-only Visit Mode.
                </p>
                <div className="mt-2.5 flex gap-2">
                  <input
                    id="input-share-url"
                    type="text"
                    readOnly
                    value={myShareUrl}
                    className="flex-1 rounded-xl border border-[#D8C5AA] bg-[#FAF6EE] px-3 py-2 font-mono-tech text-[11px] text-[#4A433A]"
                  />
                  <button
                    id="btn-copy-share-url"
                    type="button"
                    onClick={handleCopyUrl}
                    className="cozy-btn flex items-center gap-1.5 rounded-xl border border-sky-600 bg-sky-500 px-4 py-2 text-xs font-extrabold text-white"
                  >
                    {copiedUrl ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    <span>{copiedUrl ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border border-[#E6D7C1] bg-white p-4">
                <h3 className="font-display text-sm font-bold text-[#2D2A26]">
                  2. Visit a Classmate&rsquo;s Plot
                </h3>
                <form onSubmit={handleOpenPastedPlot} className="mt-2 flex gap-2">
                  <input
                    id="input-paste-visit"
                    type="text"
                    value={pasteUrl}
                    onChange={(e) => {
                      setPasteUrl(e.target.value);
                      setPasteError('');
                    }}
                    placeholder="Paste classmate #visit=... link or share code"
                    className="flex-1 rounded-xl border border-[#D8C5AA] bg-[#FAF6EE] px-3 py-2 text-xs font-semibold text-[#2D2A26]"
                  />
                  <button
                    id="btn-visit-pasted"
                    type="submit"
                    className="cozy-btn flex items-center gap-1.5 rounded-xl border border-[#5E8C61] bg-[#5E8C61] px-4 py-2 text-xs font-extrabold text-white"
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span>Visit</span>
                  </button>
                </form>
                {pasteError && (
                  <p className="mt-1.5 text-xs font-bold text-rose-600">{pasteError}</p>
                )}

                <div className="mt-3 border-t border-[#F1E8D8] pt-3">
                  <button
                    id="btn-visit-sample-classmate"
                    type="button"
                    onClick={() => {
                      enterVisitMode(SAMPLE_CLASSMATE_SNAPSHOT);
                      showActionToast('Visiting Maya (Green Mark Studio)!');
                    }}
                    className="cozy-btn flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-xs font-extrabold text-emerald-900 hover:bg-emerald-100"
                  >
                    <Users className="h-4 w-4 text-emerald-600" />
                    <span>Try Sample Dream Plot: Maya (Green Mark Studio)</span>
                  </button>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="rounded-2xl border border-[#E6D7C1] bg-white p-4">
                <h3 className="font-display text-sm font-bold text-[#2D2A26]">
                  Download Save Backup (.json)
                </h3>
                <p className="mt-0.5 text-xs font-semibold text-[#6E6356]">
                  Progress auto-saves to your browser’s localStorage. Export a JSON backup anytime to transfer devices.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    id="btn-download-save"
                    type="button"
                    onClick={handleDownloadJson}
                    className="cozy-btn flex items-center gap-1.5 rounded-xl border border-[#8C5E3C] bg-[#8C5E3C] px-4 py-2 text-xs font-extrabold text-white"
                  >
                    <Download className="h-4 w-4" />
                    <span>Download JSON Save</span>
                  </button>

                  <label className="cozy-btn flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#D8C5AA] bg-[#FAF4E8] px-4 py-2 text-xs font-extrabold text-[#5C442E]">
                    <Upload className="h-4 w-4" />
                    <span>Upload JSON File</span>
                    <input
                      type="file"
                      accept=".json,application/json"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="rounded-2xl border border-[#E6D7C1] bg-white p-4">
                <h3 className="font-display text-sm font-bold text-[#2D2A26]">
                  Or Paste Save JSON
                </h3>
                <textarea
                  rows={4}
                  value={importText}
                  onChange={(e) => {
                    setImportText(e.target.value);
                    setImportMsg('');
                  }}
                  placeholder="Paste exported JSON save data here..."
                  className="mt-2 w-full rounded-xl border border-[#D8C5AA] bg-[#FAF6EE] p-2.5 font-mono-tech text-[11px] text-[#2D2A26]"
                />
                {importMsg && <p className="mt-1 text-xs font-bold text-rose-600">{importMsg}</p>}
                <div className="mt-2 flex justify-between">
                  <div>
                    {!confirmReset ? (
                      <button
                        type="button"
                        onClick={() => setConfirmReset(true)}
                        className="flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-extrabold text-rose-700"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Reset Progress</span>
                      </button>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            resetProgress();
                            setConfirmReset(false);
                            showActionToast('Studio progress reset to starter plot.');
                          }}
                          className="rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-extrabold text-white"
                        >
                          Confirm Reset
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmReset(false)}
                          className="rounded-xl bg-stone-100 px-2.5 py-1.5 text-xs font-bold text-stone-700"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={!importText.trim()}
                    onClick={handleImportSubmit}
                    className="cozy-btn rounded-xl border border-[#5E8C61] bg-[#5E8C61] px-4 py-1.5 text-xs font-extrabold text-white disabled:opacity-45"
                  >
                    Restore Save
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
