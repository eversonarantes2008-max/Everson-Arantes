import React, { useState } from 'react';
import { Sparkles, X, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { DetectedField } from '../types';

interface SmartAutoFillModalProps {
  isOpen: boolean;
  onClose: () => void;
  fields: DetectedField[];
  onApplyFill: (updates: { id: string; value: string }[]) => void;
}

export const SmartAutoFillModal: React.FC<SmartAutoFillModalProps> = ({
  isOpen,
  onClose,
  fields,
  onApplyFill,
}) => {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successResult, setSuccessResult] = useState<{
    filledCount: number;
    summary: string;
  } | null>(null);

  if (!isOpen) return null;

  const handleAutoFillSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setIsLoading(true);
    setError(null);
    setSuccessResult(null);

    try {
      const response = await fetch('/api/auto-fill-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          fields,
        }),
      });

      if (!response.ok) {
        throw new Error('Falha ao processar o preenchimento automático.');
      }

      const data = await response.json();
      const filledFields = data.filledFields || [];

      if (filledFields.length > 0) {
        onApplyFill(filledFields);
        setSuccessResult({
          filledCount: filledFields.length,
          summary: data.summary || `Preenchidos ${filledFields.length} campos com sucesso!`,
        });
      } else {
        setError('Não foi possível identificar correspondências para os campos do formulário.');
      }
    } catch (err: any) {
      setError(err.message || 'Erro ao conectar com a IA de preenchimento.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSampleClick = (sampleText: string) => {
    setPrompt(sampleText);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-slate-900/50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-100">
                Preenchimento Inteligente com IA
              </h3>
              <p className="text-xs text-slate-400">
                Cole dados em texto livre e a IA preencherá os campos do PDF
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4">
          {/* Preset sample prompt buttons */}
          <div>
            <span className="text-xs font-medium text-slate-400 block mb-2">
              Exemplo rápido de texto de cadastro:
            </span>
            <button
              type="button"
              onClick={() =>
                handleSampleClick(
                  'João Carlos da Silva, CPF 123.456.789-00, RG 29.876.543-2 SP, CNH 01234567890, residente na Av. Brasil 1500 apto 42 em Campinas/SP, CEP 13010-000, telefone (19) 3234-5678, WhatsApp (19) 99876-5432, e-mail joao.silva@exemplo.com.br. Veículo Volkswagen Gol 1.0 Flex ano 2021/2022 prata, placa ABC-1D23, chassi 9BWCA05X3MT123456, comprador Auto Veículos Ltda CNPJ 12.345.678/0001-90.'
                )
              }
              className="w-full text-left p-3 bg-slate-950/70 hover:bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 transition-all group"
            >
              <div className="font-medium text-amber-400 group-hover:underline mb-1 flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                Carregar Dados Completos do Declarante & Veículo
              </div>
              <p className="line-clamp-2 text-[11px] text-slate-400">
                "João Carlos da Silva, CPF 123.456.789-00, RG 29.876.543-2 SP, CNH 01234567890,
                residente na Av. Brasil 1500..."
              </p>
            </button>
          </div>

          <form onSubmit={handleAutoFillSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Digite ou cole as informações:
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                rows={5}
                placeholder="Exemplo: Maria Oliveira, CPF 987.654.321-11, endereço Rua das Flores 123 Bairro Centro, telefone (11) 98888-7777..."
                className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/50 transition-all resize-none"
              />
            </div>

            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-300 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {successResult && (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-300 flex items-center gap-2">
                <CheckCircle className="w-4 h-4 shrink-0 text-emerald-400" />
                <div>
                  <span className="font-semibold">{successResult.summary}</span>
                  <p className="text-[11px] text-emerald-400/80">
                    {successResult.filledCount} campos atualizados no formulário.
                  </p>
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium rounded-xl transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isLoading || !prompt.trim()}
                className="flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 text-xs font-bold rounded-xl shadow-md shadow-amber-500/20 disabled:opacity-50 transition-all"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Processando com IA...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 fill-slate-950" />
                    Preencher Formulário
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
