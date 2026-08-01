import React, { useRef } from 'react';
import { FileUp, ShieldCheck, FileText, Sparkles, Car } from 'lucide-react';
import { SAMPLE_TEMPLATES, SampleTemplate } from '../data/sampleDocument';

interface PdfUploaderProps {
  onFileSelect: (file: File) => void;
  onSelectTemplate: (template: SampleTemplate) => void;
}

export const PdfUploader: React.FC<PdfUploaderProps> = ({ onFileSelect, onSelectTemplate }) => {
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
    <div className="flex-1 p-6 sm:p-8 bg-slate-950 flex items-center justify-center">
      <div className="max-w-3xl w-full space-y-6 text-center">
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
            Preserva 100% do layout original sem alterar a estrutura do documento, preenchendo apenas as lacunas em branco.
          </p>
        </div>

        {/* Dropzone */}
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onClick={() => fileInputRef.current?.click()}
          className="p-8 sm:p-10 border-2 border-dashed border-slate-800 hover:border-blue-500/60 bg-slate-900/50 hover:bg-slate-900 rounded-3xl cursor-pointer transition-all space-y-4 group"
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

        {/* Preset sample document trigger cards */}
        <div className="pt-2 text-left space-y-3">
          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-slate-800"></div>
            <span className="flex-shrink mx-4 text-xs font-bold text-slate-400 uppercase tracking-wider">
              MODELOS DE TESTE OFICIAIS (2 de 7)
            </span>
            <div className="flex-grow border-t border-slate-800"></div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {SAMPLE_TEMPLATES.map((tmpl) => (
              <button
                key={tmpl.id}
                onClick={() => onSelectTemplate(tmpl)}
                className="flex flex-col justify-between p-4 bg-slate-900 border border-slate-800 hover:border-blue-500/50 hover:bg-slate-800/80 rounded-2xl transition-all group text-left h-full"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="w-9 h-9 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-xl flex items-center justify-center shrink-0">
                      {tmpl.id === 'template_2' ? <Car className="w-4 h-4" /> : <ShieldCheck className="w-4 h-4" />}
                    </div>
                    <span className="px-2 py-0.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-md text-[10px] font-bold">
                      {tmpl.gapCount} lacunas
                    </span>
                  </div>

                  <div>
                    <h3 className="font-bold text-sm text-slate-200 group-hover:text-blue-400 transition-colors line-clamp-1">
                      {tmpl.title}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                      {tmpl.description}
                    </p>
                  </div>
                </div>

                <div className="pt-3 mt-2 border-t border-slate-800/80 flex items-center justify-between text-xs font-semibold text-blue-400 group-hover:translate-x-0.5 transition-transform">
                  <span>Carregar modelo</span>
                  <span>&rarr;</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
