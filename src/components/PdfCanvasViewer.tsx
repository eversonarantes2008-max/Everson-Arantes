import React, { useRef, useState } from 'react';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Sparkles,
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
  fileName?: string;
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
  fileName = '',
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
    const deltaX = (((e.clientX - dragStart.x) / rect.width) * 100) / zoom;
    const deltaY = (((e.clientY - dragStart.y) / rect.height) * 100) / zoom;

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

  const isGwmDoc = fileName.toLowerCase().includes('gwm') || fileName.toLowerCase().includes('seminovo');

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
          {/* Document Content Layout */}
          {isGwmDoc ? (
            /* GWM Seminovo Template Layout */
            <div className="p-12 font-sans text-xs text-black leading-relaxed space-y-4 pointer-events-none select-none relative">
              {/* Blue top bar */}
              <div className="absolute top-0 left-0 w-[55%] h-3 bg-blue-600"></div>

              {/* GWM Header */}
              <div className="flex items-center gap-4 pt-3 mb-4">
                <div className="text-2xl font-black tracking-widest text-black">GWM</div>
                <div className="text-sm font-bold text-slate-900 border-l-2 border-black pl-3 py-0.5">
                  Termo de Compra do veículo usado
                </div>
              </div>

              {/* Pedido RTO */}
              <div className="text-xs font-bold pt-1">
                Pedido RTO - <span className="inline-block w-[280px] border-b border-black"></span>
              </div>

              {/* Eu cliente */}
              <div className="text-xs pt-1">
                Eu (cliente), <span className="inline-block w-[320px] border-b border-black"></span>, CPF <span className="inline-block w-[150px] border-b border-black"></span>
              </div>

              {/* Benefício */}
              <div className="text-xs pt-1">
                <span className="inline-block w-[160px] border-b border-black"></span>, declaro para os devidos fins que obtive o benefício:
              </div>

              {/* Title Declaração de Venda */}
              <div className="font-extrabold text-sm text-black pt-2 pb-1">
                Declaração de Venda de Veículo Seminovo
              </div>

              {/* Declaro para os devidos fins */}
              <div className="text-xs pt-1">
                Declaro para os devidos fins que vendi meu veículo seminovo, abaixo descrito, no valor de
              </div>

              {/* R$ ... */}
              <div className="text-xs pt-1 leading-loose">
                R$ <span className="inline-block w-[300px] border-b border-black"></span> (valor por extenso) para a concessionária <span className="inline-block w-[220px] border-b border-black"></span>.
              </div>

              {/* Marca Modelo Versão */}
              <div className="text-xs pt-3 flex gap-6">
                <span>Marca <span className="inline-block w-[90px] border-b border-black"></span></span>
                <span>Modelo <span className="inline-block w-[90px] border-b border-black"></span></span>
                <span>Versão <span className="inline-block w-[90px] border-b border-black"></span></span>
              </div>

              {/* Ano / Placa */}
              <div className="text-xs pt-2 flex gap-4">
                <span>Ano Fabricação/Modelo <span className="inline-block w-[40px] border-b border-black"></span> / <span className="inline-block w-[40px] border-b border-black"></span></span>
                <span>Placa <span className="inline-block w-[120px] border-b border-black"></span></span>
              </div>

              {/* Veículo seminovo */}
              <div className="text-xs pt-3 leading-relaxed">
                O veículo seminovo está sendo vendido como parte do pagamento na aquisição do veículo novo, de marca GWM, modelo <span className="inline-block w-[120px] border-b border-black"></span>.
              </div>

              {/* Data */}
              <div className="text-xs font-bold pt-3">
                Data: <span className="inline-block w-[35px] border-b border-black text-center font-normal"></span> / <span className="inline-block w-[60px] border-b border-black text-center font-normal"></span> / <span className="inline-block w-[50px] border-b border-black text-center font-normal"></span> .
              </div>

              {/* Signatures */}
              <div className="pt-8 grid grid-cols-2 gap-8 text-xs font-bold">
                <div>
                  <div className="mb-2">(Cliente Assinatura) <span className="inline-block w-[110px] border-b border-black"></span></div>
                  <div className="font-normal text-[11px] space-y-1">
                    <div>Nome: <span className="inline-block w-[180px] border-b border-black"></span></div>
                    <div>Fone: <span className="inline-block w-[180px] border-b border-black"></span></div>
                    <div>E-mail: <span className="inline-block w-[180px] border-b border-black"></span></div>
                  </div>
                </div>

                <div>
                  <div className="mb-2">(Concess. Assinatura) <span className="inline-block w-[110px] border-b border-black"></span></div>
                  <div className="font-normal text-[11px] space-y-1">
                    <div>Nome: <span className="inline-block w-[180px] border-b border-black"></span></div>
                    <div>Função: <span className="inline-block w-[180px] border-b border-black"></span></div>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="pt-6 text-xs font-bold text-black">
                Proprietário (RECONHECER POR AUTENTICIDADE)
              </div>
            </div>
          ) : (
            /* Termo de Responsabilidade Template Layout */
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
          )}

          {/* Interactive Field Overlays */}
          {pageFields.map((field) => {
            const isSelected = field.id === selectedFieldId;
            const formattedVal = formatWithMask(field.value, field.type);

            return (
              <div
                key={field.id}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectField(field.id);
                }}
                onMouseDown={(e) => !previewMode && handleMouseDown(e, field)}
                style={{
                  left: `${field.box.x}%`,
                  top: `${field.box.y}%`,
                  width: `${field.box.width}%`,
                  height: `${field.box.height}%`,
                }}
                className={`absolute flex items-center transition-all cursor-pointer rounded ${
                  previewMode
                    ? 'border-none bg-transparent'
                    : isSelected
                    ? 'border-2 border-blue-500 bg-blue-500/20 shadow-lg shadow-blue-500/30 z-30'
                    : field.value
                    ? 'border border-dashed border-emerald-500/80 bg-emerald-500/10 hover:bg-emerald-500/20 z-20'
                    : 'border border-dashed border-amber-500/80 bg-amber-500/10 hover:bg-amber-500/20 z-20 animate-pulse'
                }`}
                title={`${field.label} (${field.type})`}
              >
                {/* Visual Field Input Preview */}
                <span
                  style={{
                    fontSize: `${field.fontSize || 10}px`,
                    color: field.color || '#0f172a',
                    textAlign: field.align || 'left',
                  }}
                  className="w-full px-1 truncate font-semibold tracking-wide"
                >
                  {formattedVal || (!previewMode && (
                    <span className="text-amber-700/70 text-[10px] italic font-normal">
                      [{field.label}]
                    </span>
                  ))}
                </span>

                {/* Selected Indicator Handle */}
                {!previewMode && isSelected && (
                  <div className="absolute -top-6 left-0 bg-blue-600 text-white text-[10px] px-2 py-0.5 rounded-t font-mono shadow-md flex items-center gap-1 z-40 whitespace-nowrap">
                    <span>{field.label}</span>
                    <span className="opacity-75 text-[9px]">({field.type})</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
