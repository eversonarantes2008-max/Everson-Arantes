import React from 'react';
import {
  X,
  Trash2,
  Plus,
  Type as TypeIcon,
  Maximize2,
  Move,
  Palette,
  AlignLeft,
  AlignCenter,
  AlignRight,
  ShieldAlert,
} from 'lucide-react';
import { DetectedField, FieldType, TextAlignment } from '../types';
import { formatWithMask } from '../utils/maskUtils';

interface FieldEditorDrawerProps {
  selectedField: DetectedField | null;
  onUpdateField: (updated: DetectedField) => void;
  onDeleteField: (id: string) => void;
  onAddField: () => void;
  onClose: () => void;
  totalFieldsCount: number;
}

const FIELD_TYPES: FieldType[] = [
  'Texto',
  'CPF',
  'RG',
  'CNPJ',
  'CEP',
  'Telefone',
  'Celular',
  'E-mail',
  'Data',
  'Hora',
  'Cidade',
  'Estado',
  'País',
  'Valor monetário',
  'Número',
  'Placa',
  'Chassi',
  'Assinatura',
  'Checkbox',
  'Lista suspensa',
];

export const FieldEditorDrawer: React.FC<FieldEditorDrawerProps> = ({
  selectedField,
  onUpdateField,
  onDeleteField,
  onAddField,
  onClose,
  totalFieldsCount,
}) => {
  if (!selectedField) {
    return (
      <div className="w-80 bg-slate-900 border-l border-slate-800 p-5 flex flex-col justify-between text-slate-400 text-xs">
        <div>
          <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
            <span className="font-semibold text-slate-200">Editor de Campos</span>
            <span className="px-2 py-0.5 bg-slate-800 text-slate-400 rounded text-[10px]">
              {totalFieldsCount} campos
            </span>
          </div>
          <div className="p-4 bg-slate-950/60 border border-slate-800 rounded-xl text-center space-y-2">
            <TypeIcon className="w-6 h-6 text-slate-600 mx-auto" />
            <p className="font-medium text-slate-300">Nenhum campo selecionado</p>
            <p className="text-[11px] text-slate-500">
              Clique em qualquer caixa de campo no PDF ou na lista ao lado para editar.
            </p>
          </div>
        </div>

        <button
          onClick={onAddField}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          Adicionar Campo Manualmente
        </button>
      </div>
    );
  }

  const handleValueChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const rawValue = e.target.value;
    const formatted = formatWithMask(rawValue, selectedField.type);
    onUpdateField({
      ...selectedField,
      value: formatted,
    });
  };

  return (
    <div className="w-80 bg-slate-900 border-l border-slate-800 flex flex-col h-full text-slate-200 text-xs shadow-xl z-20">
      {/* Drawer Header */}
      <div className="flex items-center justify-between p-4 border-b border-slate-800">
        <div>
          <span className="font-bold text-slate-100 text-sm block">Propriedades do Campo</span>
          <span className="text-[10px] text-blue-400 font-mono">ID: {selectedField.id}</span>
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-200"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Drawer Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Value Input */}
        <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-1.5">
          <label className="block font-semibold text-slate-300 text-[11px]">
            Valor Atual do Campo:
          </label>
          <input
            type="text"
            value={selectedField.value}
            onChange={handleValueChange}
            placeholder={`Digite ${selectedField.type.toLowerCase()}...`}
            className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs font-medium text-white focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* Label Name */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-400 mb-1">
            Rótulo / Nome do Campo
          </label>
          <input
            type="text"
            value={selectedField.label}
            onChange={(e) => onUpdateField({ ...selectedField, label: e.target.value })}
            className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* Field Type Select */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-400 mb-1">
            Tipo de Dado
          </label>
          <select
            value={selectedField.type}
            onChange={(e) => {
              const newType = e.target.value as FieldType;
              const remasked = formatWithMask(selectedField.value, newType);
              onUpdateField({ ...selectedField, type: newType, value: remasked });
            }}
            className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500"
          >
            {FIELD_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        {/* Position & Dimensions */}
        <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
          <div className="flex items-center gap-1.5 font-semibold text-[11px] text-slate-300">
            <Move className="w-3.5 h-3.5 text-blue-400" />
            Posição e Tamanho (%)
          </div>
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <div>
              <span className="text-slate-500 block">X Pos (%)</span>
              <input
                type="number"
                step="0.1"
                value={selectedField.box.x}
                onChange={(e) =>
                  onUpdateField({
                    ...selectedField,
                    box: { ...selectedField.box, x: parseFloat(e.target.value) || 0 },
                  })
                }
                className="w-full px-2 py-1 bg-slate-900 border border-slate-800 rounded text-slate-200"
              />
            </div>
            <div>
              <span className="text-slate-500 block">Y Pos (%)</span>
              <input
                type="number"
                step="0.1"
                value={selectedField.box.y}
                onChange={(e) =>
                  onUpdateField({
                    ...selectedField,
                    box: { ...selectedField.box, y: parseFloat(e.target.value) || 0 },
                  })
                }
                className="w-full px-2 py-1 bg-slate-900 border border-slate-800 rounded text-slate-200"
              />
            </div>
            <div>
              <span className="text-slate-500 block">Largura (%)</span>
              <input
                type="number"
                step="0.1"
                value={selectedField.box.width}
                onChange={(e) =>
                  onUpdateField({
                    ...selectedField,
                    box: { ...selectedField.box, width: parseFloat(e.target.value) || 5 },
                  })
                }
                className="w-full px-2 py-1 bg-slate-900 border border-slate-800 rounded text-slate-200"
              />
            </div>
            <div>
              <span className="text-slate-500 block">Altura (%)</span>
              <input
                type="number"
                step="0.1"
                value={selectedField.box.height}
                onChange={(e) =>
                  onUpdateField({
                    ...selectedField,
                    box: { ...selectedField.box, height: parseFloat(e.target.value) || 2 },
                  })
                }
                className="w-full px-2 py-1 bg-slate-900 border border-slate-800 rounded text-slate-200"
              />
            </div>
          </div>
        </div>

        {/* Font styling */}
        <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
          <div className="flex items-center gap-1.5 font-semibold text-[11px] text-slate-300">
            <Palette className="w-3.5 h-3.5 text-blue-400" />
            Aparência da Fonte
          </div>
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <div>
              <span className="text-slate-500 block">Fonte</span>
              <select
                value={selectedField.fontFamily || 'Helvetica'}
                onChange={(e) =>
                  onUpdateField({ ...selectedField, fontFamily: e.target.value as any })
                }
                className="w-full px-2 py-1 bg-slate-900 border border-slate-800 rounded text-slate-200"
              >
                <option value="Helvetica">Helvetica</option>
                <option value="Times">Times New Roman</option>
                <option value="Courier">Courier</option>
              </select>
            </div>

            <div>
              <span className="text-slate-500 block">Tamanho (pt)</span>
              <input
                type="number"
                value={selectedField.fontSize || 10}
                onChange={(e) =>
                  onUpdateField({
                    ...selectedField,
                    fontSize: parseInt(e.target.value, 10) || 10,
                  })
                }
                className="w-full px-2 py-1 bg-slate-900 border border-slate-800 rounded text-slate-200"
              />
            </div>
          </div>

          <div>
            <span className="text-slate-500 block mb-1">Alinhamento</span>
            <div className="flex gap-1">
              {(['left', 'center', 'right'] as TextAlignment[]).map((align) => (
                <button
                  key={align}
                  type="button"
                  onClick={() => onUpdateField({ ...selectedField, align })}
                  className={`flex-1 py-1 rounded border text-center transition-colors ${
                    selectedField.align === align
                      ? 'bg-blue-600 border-blue-500 text-white'
                      : 'bg-slate-900 border-slate-800 text-slate-400'
                  }`}
                >
                  {align === 'left' && <AlignLeft className="w-3.5 h-3.5 mx-auto" />}
                  {align === 'center' && <AlignCenter className="w-3.5 h-3.5 mx-auto" />}
                  {align === 'right' && <AlignRight className="w-3.5 h-3.5 mx-auto" />}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Drawer Footer Actions */}
      <div className="p-4 border-t border-slate-800 space-y-2">
        <button
          onClick={() => onDeleteField(selectedField.id)}
          className="w-full flex items-center justify-center gap-1.5 px-3 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded-xl font-medium transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Excluir Campo
        </button>

        <button
          onClick={onAddField}
          className="w-full flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl font-medium transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          Adicionar Outro Campo
        </button>
      </div>
    </div>
  );
};
