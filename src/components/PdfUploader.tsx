import React, { useRef } from 'react';
import { FileUp, ShieldCheck, FileText, Sparkles } from 'lucide-react';

interface PdfUploaderProps {
  onFileSelect: (file: File) => void;
  onLoadSample: () => void;
}

export const PdfUploader: React.FC<PdfUploaderProps> = ({ onFileSelect, onLoadSample }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
        onFileSelect(file);
      }
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileSelect(e.target.files[0]);
    }
  };

  return (
    <div className="flex-1 p-8 bg-slate-950 flex items-center justify-center">
      <div className="max-w-2xl w-full space-y-6 text-center">
        {/* Title */}
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-500/10 border border-blue-500/20 rounded-full text-blue-400 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            Detecção Automática de Lacunas e Linhas
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight">
            Transforme qualquer PDF em um Formulário Inteligente
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-lg mx-auto">
            Preserva 100% do layout original. Detecta apenas lacunas reais e permite preenchimento
            manual ou com IA.
          </p>
        </div>

        {/* Dropzone */}
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onClick={() => fileInputRef.current?.click()}
          className="p-10 border-2 border-dashed border-slate-800 hover:border-blue-500/60 bg-slate-900/50 hover:bg-slate-900 rounded-3xl cursor-pointer transition-all space-y-4 group"
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf"
            onChange={handleInputChange}
            className="hidden"
          />

          <div className="w-16 h-16 bg-blue-600/20 text-blue-400 border border-blue-500/30 rounded-2xl flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
            <FileUp className="w-8 h-8" />
          </div>

          <div className="space-y-1">
            <p className="text-sm font-bold text-slate-200">
              Arraste e solte seu arquivo PDF aqui
            </p>
            <p className="text-xs text-slate-500">ou clique para selecionar do dispositivo</p>
          </div>
        </div>

        {/* Preset sample document trigger */}
        <div className="pt-2">
          <div className="relative flex py-2 items-center">
            <div className="flex-grow border-t border-slate-800"></div>
            <span className="flex-shrink mx-4 text-xs text-slate-500">OU TESTE COM O EXEMPLO</span>
            <div className="flex-grow border-t border-slate-800"></div>
          </div>

          <button
            onClick={onLoadSample}
            className="w-full flex items-center justify-between p-4 bg-slate-900 border border-slate-800 hover:border-blue-500/40 rounded-2xl transition-all group"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-xl flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="text-left">
                <span className="font-bold text-sm text-slate-200 block group-hover:text-blue-400 transition-colors">
                  Carregar PDF: Termo de Responsabilidade de Veículo
                </span>
                <span className="text-xs text-slate-400">
                  33 lacunas detectadas (CPF, RG, CNH, Placa, Chassi, Endereço, Telefones)
                </span>
              </div>
            </div>

            <span className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold shadow-md">
              Testar Agora
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
