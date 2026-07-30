import React, { useRef, useState, useEffect } from 'react';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Sparkles,
  Layers,
  ChevronLeft,
  ChevronRight,
  Eye,
  Edit3,
} from 'lucide-react';
import { DetectedField } from '../types';
import { formatWithMask } from '../utils/maskUtils';

interface PdfCanvasViewerProps {
  fields: DetectedField[];
  selectedFieldId: string | null;
  onSelectField: (id: string | null) => void;
  onUpdateField: (updated: DetectedField) => void;
  pageCount: number;
  currentPage: number;
  setCurrentPage: (page: number) => void;
  previewMode: boolean;
  setPreviewMode: (mode: boolean) => void;
  onDetectWithAi: () => void;
  isAiDetecting: boolean;
}

export const PdfCanvasViewer: React.FC<PdfCanvasViewerProps> = ({
  fields,
  selectedFieldId,
  onSelectField,
  onUpdateField,
  pageCount,
  currentPage,
  setCurrentPage,
  previewMode,
  setPreviewMode,
  onDetectWithAi,
  isAiDetecting,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1.0);
  const [draggingFieldId, setDraggingFieldId] = useState<string | null>(null);
  const [dragStart, setDragStart] = useState<{ x: number; y: number; origBoxX: number; origBoxY: number } | null>(null);

  // Filter fields for current page
  const pageFields = fields.filter((f) => (f.pageNumber || 1) === currentPage);

  // Handle Drag / Move
  const handleMouseDown = (e: React.MouseEvent, field: DetectedField) => {
    e.stopPropagation();
    onSelectField(field.id);
    setDraggingFieldId(field.id);
    setDragStart({
      x: e.clientX,
      y: e.clientY,
      origBoxX: field.box.x,
      origBoxY: field.box.y,
    });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!draggingFieldId || !dragStart || !containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const deltaX = ((e.clientX - dragStart.x) / rect.width) * 100 / zoom;
    const deltaY = ((e.clientY - dragStart.y) / rect.height) * 100 / zoom;

    const field = fields.find((f) => f.id === draggingFieldId);
    if (!field) return;

    const newX = Math.max(0, Math.min(100 - field.box.width, dragStart.origBoxX + deltaX));
    const newY = Math.max(0, Math.min(100 - field.box.height, dragStart.origBoxY + deltaY));

    onUpdateField({
      ...field,
      box: {
        ...field.box,
        x: Number(newX.toFixed(2)),
        y: Number(newY.toFixed(2)),
      },
    });
  };

  const handleMouseUp = () => {
    setDraggingFieldId(null);
    setDragStart(null);
  };

  return (
    <div
      className="flex-1 flex flex-col bg-slate-950 relative overflow-hidden select-none"
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
    >
      {/* Top Toolbar */}
      <div className="h-12 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-4 text-xs z-10">
        {/* Page navigation */}
        <div className="flex items-center gap-2">
          <button
            disabled={currentPage <= 1}
            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
            className="p-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-300"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-slate-300 font-medium">
            Página <span className="text-white font-bold">{currentPage}</span> de {pageCount}
          </span>
          <button
            disabled={currentPage >= pageCount}
            onClick={() => setCurrentPage(Math.min(pageCount, currentPage + 1))}
            className="p-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-300"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* AI Detection re-scan button */}
        <button
          onClick={onDetectWithAi}
          disabled={isAiDetecting}
          className="flex items-center gap-1.5 px-3 py-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-lg font-semibold shadow-sm text-[11px] disabled:opacity-50"
          title="Re-analisar layout com IA para encontrar novas lacunas"
        >
          <Sparkles className="w-3.5 h-3.5" />
          {isAiDetecting ? 'Detectando Lacunas...' : 'Detectar Lacunas com IA'}
        </button>

        {/* Controls: Zoom & Mode */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-slate-950 px-2 py-1 rounded-lg border border-slate-800">
            <button
              onClick={() => setZoom(Math.max(0.6, zoom - 0.1))}
              className="text-slate-400 hover:text-slate-200"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] font-mono text-slate-300 w-12 text-center">
              {Math.round(zoom * 100)}%
            </span>
            <button
              onClick={() => setZoom(Math.min(2.0, zoom + 0.1))}
              className="text-slate-400 hover:text-slate-200"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setZoom(1.0)}
              className="text-slate-400 hover:text-slate-200 ml-1"
              title="Reset Zoom"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          </div>

          <button
            onClick={() => setPreviewMode(!previewMode)}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg border text-xs font-semibold transition-all ${
              previewMode
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
            }`}
          >
            {previewMode ? (
              <>
                <Eye className="w-3.5 h-3.5 text-emerald-400" />
                Modo Pré-visualização
              </>
            ) : (
              <>
                <Edit3 className="w-3.5 h-3.5 text-blue-400" />
                Modo Edição
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Canvas Scroll View */}
      <div className="flex-1 overflow-auto p-8 flex justify-center items-start">
        <div
          ref={containerRef}
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: 'top center',
            transition: draggingFieldId ? 'none' : 'transform 0.15s ease-out',
          }}
          className="relative bg-white shadow-2xl rounded-sm w-[750px] min-h-[1060px] text-slate-900 overflow-hidden border border-slate-300"
        >
          {/* Document Content Layout (Simulated document canvas/image background) */}
          <div className="p-12 font-sans text-xs text-black leading-relaxed space-y-4 pointer-events-none select-none">
            {/* Header Document title */}
            <div className="text-center font-bold text-base border-b-2 border-black pb-1 mb-6 tracking-wide">
              TERMO DE RESPONSABILIDADE
            </div>

            {/* Paragraph 1 */}
            <p className="leading-loose">
              Eu, <span className="inline-block w-[380px] border-b border-black"></span>, inscrito no CPF sob o n°{' '}
              <span className="inline-block w-[140px] border-b border-black"></span>, RG. N°{' '}
              <span className="inline-block w-[100px] border-b border-black"></span>, e CNH N°{' '}
              <span className="inline-block w-[80px] border-b border-black"></span>, residente e domiciliado na{' '}
              <span className="inline-block w-[400px] border-b border-black"></span>, CEP{' '}
              <span className="inline-block w-[90px] border-b border-black"></span>, Bairro{' '}
              <span className="inline-block w-[130px] border-b border-black"></span>, Município de{' '}
              <span className="inline-block w-[110px] border-b border-black"></span>, Estado de{' '}
              <span className="inline-block w-[75px] border-b border-black"></span>, Telefone n° ({' '}
              <span className="inline-block w-[110px] border-b border-black"></span> ), DECLARO, PARA TODOS OS FINS DE DIREITO, QUE VENDI, NESTA DATA, O VEÍCULO ABAIXO DESCRITO, DE MINHA PROPRIEDADE, LIVRE E DESEMBARAÇADO DE QUALQUER ÔNUS, a{' '}
              <span className="inline-block w-[210px] border-b border-black"></span>, inscrita no CNPJ sob o n°{' '}
              <span className="inline-block w-[430px] border-b border-black"></span>.
            </p>

            {/* Car Characteristics Section */}
            <div className="pt-4">
              <div className="text-center font-bold border-b border-black pb-0.5 mb-3 tracking-wide">
                CARACTERÍSTICAS DO VEÍCULO / PROPRIETÁRIO
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Marca <span className="inline-block w-[120px] border-b border-black"></span></span>
                  <span>Modelo: <span className="inline-block w-[120px] border-b border-black"></span></span>
                  <span>Ano/Modelo <span className="inline-block w-[60px] border-b border-black"></span> / <span className="inline-block w-[45px] border-b border-black"></span></span>
                </div>

                <div className="flex justify-between">
                  <span>Placa: <span className="inline-block w-[110px] border-b border-black"></span></span>
                  <span>Chassi <span className="inline-block w-[280px] border-b border-black"></span></span>
                </div>

                <div className="flex justify-between">
                  <span>Proprietário: <span className="inline-block w-[390px] border-b border-black"></span></span>
                  <span>CPF: <span className="inline-block w-[70px] border-b border-black"></span></span>
                </div>

                <div>
                  <span>RG/UF: <span className="inline-block w-[130px] border-b border-black"></span> / <span className="inline-block w-[50px] border-b border-black"></span> .</span>
                </div>
              </div>
            </div>

            {/* Declaration Legal Clauses */}
            <div className="pt-3 text-[10px] text-justify space-y-1.5 leading-normal">
              <p>Declaro, ainda, que:</p>
              <p>- estou ciente de minha responsabilidade quanto ao veículo ora transacionado, nas esferas civil, administrativa e criminal, por qualquer evento ocorrido até a presente data;</p>
              <p>- me obrigo a fornecer, neste ato e a qualquer momento que se fizer necessário, toda e qualquer documentação para viabilizar a transferência do veículo;</p>
              <p>- me responsabilizo por todas as infrações, penalidades, multas, taxas, IPVA, tributos e outros débitos incidentes sobre o veículo até a presente data;</p>
              <p>- me comprometo a pagar os valores relativos aos débitos incidentes sobre o veículo relativos a período anterior a esta data, informando, para tanto, endereço, telefone e e-mail abaixo...</p>
            </div>

            {/* Date block */}
            <div className="pt-4 font-semibold text-xs">
              <p>Por ser verdade, firmo o presente.</p>
              <p className="mt-1">
                Campinas, <span className="inline-block w-[35px] border-b border-black"></span> de{' '}
                <span className="inline-block w-[90px] border-b border-black"></span> de 20<span className="inline-block w-[35px] border-b border-black"></span>.
              </p>
              <div className="mt-8 text-center border-t border-black w-72 pt-1 font-normal text-[11px]">
                Proprietário (RECONHECER POR AUTENTICIDADE)
              </div>
            </div>

            {/* Bottom Box */}
            <div className="border border-black p-3 space-y-1.5 mt-6 font-bold text-[11px]">
              <div className="text-[10px] text-slate-800 uppercase tracking-tight">
                DADOS PARA EVENTUAIS COMUNICAÇÕES E COBRANÇAS RELATIVAS AO VEÍCULO AQUI DESCRITO
              </div>

              <div>
                Endereço residencial: <span className="inline-block w-[340px] border-b border-black font-normal"></span>
              </div>
              <div>
                Endereço comercial: <span className="inline-block w-[350px] border-b border-black font-normal"></span>
              </div>
              <div className="flex justify-between">
                <span>Telefone com DDD: <span className="inline-block w-[190px] border-b border-black font-normal"></span></span>
                <span>WhatsApp: <span className="inline-block w-[85px] border-b border-black font-normal"></span></span>
              </div>
              <div>
                e-mails: <span className="inline-block w-[420px] border-b border-black font-normal"></span>
              </div>
              <div>
                Principal condutor: <span className="inline-block w-[360px] border-b border-black font-normal"></span>
              </div>
              <div className="flex justify-between">
                <span>CNH do principal condutor: <span className="inline-block w-[170px] border-b border-black font-normal"></span></span>
                <span>CPF: <span className="inline-block w-[130px] border-b border-black font-normal"></span></span>
              </div>

              <div className="pt-6 text-center">
                <div className="border-t border-black w-96 mx-auto pt-1 font-semibold text-[10px]">
                  Nome e assinatura do declarante
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Overlay Fields */}
          {pageFields.map((field) => {
            const isSelected = field.id === selectedFieldId;

            return (
              <div
                key={field.id}
                onMouseDown={(e) => !previewMode && handleMouseDown(e, field)}
                onClick={() => onSelectField(field.id)}
                style={{
                  left: `${field.box.x}%`,
                  top: `${field.box.y}%`,
                  width: `${field.box.width}%`,
                  height: `${field.box.height}%`,
                }}
                className={`absolute transition-colors flex items-center px-1 font-mono cursor-pointer ${
                  previewMode
                    ? 'border-none'
                    : isSelected
                    ? 'border-2 border-blue-500 bg-blue-500/20 shadow-lg z-30'
                    : 'border border-sky-400/70 bg-sky-400/10 hover:bg-sky-400/20 z-20'
                }`}
              >
                {/* Field Value Text */}
                <input
                  type="text"
                  value={field.value}
                  onChange={(e) => {
                    const masked = formatWithMask(e.target.value, field.type);
                    onUpdateField({ ...field, value: masked });
                  }}
                  readOnly={previewMode}
                  style={{
                    fontSize: `${field.fontSize || 10}px`,
                    fontFamily: field.fontFamily || 'Helvetica',
                    color: field.color || '#0f172a',
                    textAlign: field.align || 'left',
                  }}
                  className="w-full bg-transparent border-none outline-none font-sans font-medium text-slate-900 px-0.5 focus:bg-white/80 focus:rounded"
                  placeholder={previewMode ? '' : field.label}
                />

                {/* Selected handle indicators */}
                {isSelected && !previewMode && (
                  <>
                    <div className="absolute -top-4 left-0 bg-blue-600 text-white text-[9px] px-1.5 py-0.5 rounded font-bold shadow-md truncate max-w-[150px]">
                      {field.label} ({field.type})
                    </div>
                    <div className="w-2 h-2 bg-blue-600 border border-white absolute -bottom-1 -right-1 rounded-full cursor-se-resize" />
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
