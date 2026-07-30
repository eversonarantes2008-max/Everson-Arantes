import React from 'react';
import {
  FileText,
  Sparkles,
  History,
  Download,
  Upload,
  Settings,
  ShieldCheck,
  Smartphone,
  Eye,
  PlusCircle,
} from 'lucide-react';

interface HeaderProps {
  currentTab: 'editor' | 'fill' | 'history' | 'supabase';
  setCurrentTab: (tab: 'editor' | 'fill' | 'history' | 'supabase') => void;
  onUploadClick: () => void;
  onLoadSampleClick: () => void;
  onOpenAutoFill: () => void;
  onDownloadClick: (type: 'flattened' | 'acroform' | 'json') => void;
  hasDocument: boolean;
  fieldCount: number;
  filledCount: number;
  isPwaInstallable: boolean;
  onInstallPwa: () => void;
  isOffline: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  setCurrentTab,
  onUploadClick,
  onLoadSampleClick,
  onOpenAutoFill,
  onDownloadClick,
  hasDocument,
  fieldCount,
  filledCount,
  isPwaInstallable,
  onInstallPwa,
  isOffline,
}) => {
  const [downloadDropdown, setDownloadDropdown] = React.useState(false);

  return (
    <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur border-b border-slate-800 text-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo & Name */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-sky-400 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-transparent">
                  Preenchendo AI
                </span>
                <span className="px-2 py-0.5 text-[10px] font-semibold bg-blue-500/20 text-blue-400 border border-blue-500/30 rounded-full">
                  Layout 100%
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">
                Formulários inteligentes preservando o layout original
              </p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-950/60 p-1 rounded-xl border border-slate-800">
            <button
              id="tab-editor-btn"
              onClick={() => setCurrentTab('editor')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                currentTab === 'editor'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              Editor & Visualizador
            </button>

            <button
              id="tab-fill-btn"
              onClick={() => setCurrentTab('fill')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                currentTab === 'fill'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              Preenchimento Direct ({filledCount}/{fieldCount})
            </button>

            <button
              id="tab-history-btn"
              onClick={() => setCurrentTab('history')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                currentTab === 'history'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              Histórico
            </button>

            <button
              id="tab-supabase-btn"
              onClick={() => setCurrentTab('supabase')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                currentTab === 'supabase'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <Settings className="w-3.5 h-3.5" />
              Nuvem / Supabase
            </button>
          </nav>

          {/* Action Toolbar */}
          <div className="flex items-center gap-2">
            {/* PWA Install Button */}
            {isPwaInstallable && (
              <button
                id="pwa-install-btn"
                onClick={onInstallPwa}
                className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-lg text-xs font-medium transition-colors"
                title="Instalar aplicativo no dispositivo"
              >
                <Smartphone className="w-3.5 h-3.5" />
                Instalar App
              </button>
            )}

            {isOffline && (
              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-1 bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-md text-[11px]">
                Modo Offline
              </span>
            )}

            {/* Smart AI Auto-Fill Button */}
            {hasDocument && (
              <button
                id="ai-autofill-trigger-btn"
                onClick={onOpenAutoFill}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-semibold rounded-lg text-xs shadow-md shadow-amber-500/20 transition-all active:scale-95"
              >
                <Sparkles className="w-3.5 h-3.5 fill-slate-950" />
                Preencher com IA
              </button>
            )}

            {/* Sample PDF quick load button */}
            <button
              id="load-sample-btn"
              onClick={onLoadSampleClick}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-medium transition-colors"
              title="Carregar PDF de Exemplo: Termo de Responsabilidade de Veículo"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
              Exemplo
            </button>

            {/* Upload Button */}
            <button
              id="upload-pdf-header-btn"
              onClick={onUploadClick}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-medium transition-colors"
            >
              <Upload className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Upload PDF</span>
            </button>

            {/* Download Dropdown */}
            {hasDocument && (
              <div className="relative">
                <button
                  id="download-dropdown-btn"
                  onClick={() => setDownloadDropdown(!downloadDropdown)}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold shadow-md shadow-blue-600/30 transition-all"
                >
                  <Download className="w-3.5 h-3.5" />
                  Baixar
                </button>

                {downloadDropdown && (
                  <div className="absolute right-0 mt-2 w-52 bg-slate-900 border border-slate-800 rounded-xl shadow-xl z-50 py-1.5 text-xs text-slate-200">
                    <button
                      id="download-flattened-pdf-btn"
                      onClick={() => {
                        onDownloadClick('flattened');
                        setDownloadDropdown(false);
                      }}
                      className="w-full text-left px-3.5 py-2 hover:bg-slate-800 flex flex-col gap-0.5"
                    >
                      <span className="font-semibold text-slate-100">PDF Preenchido</span>
                      <span className="text-[10px] text-slate-400">Texto impresso no layout original</span>
                    </button>

                    <button
                      id="download-acroform-pdf-btn"
                      onClick={() => {
                        onDownloadClick('acroform');
                        setDownloadDropdown(false);
                      }}
                      className="w-full text-left px-3.5 py-2 hover:bg-slate-800 flex flex-col gap-0.5 border-t border-slate-800"
                    >
                      <span className="font-semibold text-slate-100">PDF Editável (AcroForm)</span>
                      <span className="text-[10px] text-slate-400">Com campos de formulário nativos</span>
                    </button>

                    <button
                      id="download-json-btn"
                      onClick={() => {
                        onDownloadClick('json');
                        setDownloadDropdown(false);
                      }}
                      className="w-full text-left px-3.5 py-2 hover:bg-slate-800 flex flex-col gap-0.5 border-t border-slate-800"
                    >
                      <span className="font-semibold text-slate-100">Dados JSON</span>
                      <span className="text-[10px] text-slate-400">Exportar dados e coordenadas</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Mobile Navigation bar */}
        <div className="flex md:hidden items-center justify-around py-2 border-t border-slate-800 text-xs">
          <button
            onClick={() => setCurrentTab('editor')}
            className={`px-2 py-1 rounded-md ${currentTab === 'editor' ? 'text-blue-400 font-bold' : 'text-slate-400'}`}
          >
            Editor
          </button>
          <button
            onClick={() => setCurrentTab('fill')}
            className={`px-2 py-1 rounded-md ${currentTab === 'fill' ? 'text-blue-400 font-bold' : 'text-slate-400'}`}
          >
            Preencher
          </button>
          <button
            onClick={() => setCurrentTab('history')}
            className={`px-2 py-1 rounded-md ${currentTab === 'history' ? 'text-blue-400 font-bold' : 'text-slate-400'}`}
          >
            Histórico
          </button>
          <button
            onClick={() => setCurrentTab('supabase')}
            className={`px-2 py-1 rounded-md ${currentTab === 'supabase' ? 'text-blue-400 font-bold' : 'text-slate-400'}`}
          >
            Nuvem
          </button>
        </div>
      </div>
    </header>
  );
};
