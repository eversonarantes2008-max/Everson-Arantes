import React from 'react';
import {
  History,
  FileText,
  Calendar,
  User,
  Download,
  Trash2,
  ExternalLink,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { DocumentHistoryItem } from '../types';

interface HistoryPanelProps {
  historyItems: DocumentHistoryItem[];
  onLoadHistoryItem: (item: DocumentHistoryItem) => void;
  onDeleteHistoryItem: (id: string) => void;
  onClearHistory: () => void;
}

export const HistoryPanel: React.FC<HistoryPanelProps> = ({
  historyItems,
  onLoadHistoryItem,
  onDeleteHistoryItem,
  onClearHistory,
}) => {
  if (historyItems.length === 0) {
    return (
      <div className="flex-1 p-8 bg-slate-950 flex items-center justify-center">
        <div className="max-w-md w-full p-8 bg-slate-900 border border-slate-800 rounded-2xl text-center space-y-4">
          <div className="w-12 h-12 bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded-2xl flex items-center justify-center mx-auto">
            <History className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-100">Nenhum Documento no Histórico</h3>
            <p className="text-xs text-slate-400 mt-1">
              Todos os documentos preenchidos ficam salvos automaticamente aqui para fácil acesso.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-6 sm:p-8 bg-slate-950 overflow-y-auto">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <History className="w-5 h-5 text-blue-400" />
              Histórico de Documentos Preenchidos
            </h2>
            <p className="text-xs text-slate-400">
              Acesse e restaure versões anteriores de seus formulários
            </p>
          </div>

          <button
            onClick={onClearHistory}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg text-xs font-medium transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Limpar Histórico
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {historyItems.map((item) => {
            const filledCount = item.fields.filter((f) => f.value && f.value.trim().length > 0).length;

            return (
              <div
                key={item.id}
                className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 space-y-4 shadow-lg transition-all"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-600/20 text-blue-400 border border-blue-500/30 rounded-xl flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-slate-100 line-clamp-1">
                        {item.fileName}
                      </h3>
                      <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-500" />
                          {new Date(item.createdAt).toLocaleDateString('pt-BR', {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                        <span>•</span>
                        <span className="font-mono">v{item.version}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => onDeleteHistoryItem(item.id)}
                    className="p-1.5 text-slate-500 hover:text-red-400 rounded-lg hover:bg-slate-800 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Stats badge */}
                <div className="flex items-center justify-between p-3 bg-slate-950 rounded-xl text-xs border border-slate-800/80">
                  <div className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    {filledCount} de {item.fields.length} campos preenchidos
                  </div>
                  <span className="text-[11px] text-slate-400">
                    {item.pageCount} {item.pageCount === 1 ? 'página' : 'páginas'}
                  </span>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 pt-1">
                  <button
                    onClick={() => onLoadHistoryItem(item)}
                    className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold shadow-md transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Abrir no Editor
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
