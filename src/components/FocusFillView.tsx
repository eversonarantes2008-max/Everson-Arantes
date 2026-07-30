import React from 'react';
import { CheckCircle2, Circle, Search, Sparkles, Filter, FileText } from 'lucide-react';
import { DetectedField, FieldType } from '../types';
import { formatWithMask } from '../utils/maskUtils';

interface FocusFillViewProps {
  fields: DetectedField[];
  onUpdateField: (field: DetectedField) => void;
  onOpenAutoFill: () => void;
}

export const FocusFillView: React.FC<FocusFillViewProps> = ({
  fields,
  onUpdateField,
  onOpenAutoFill,
}) => {
  const [search, setSearch] = React.useState('');
  const [typeFilter, setTypeFilter] = React.useState<string>('all');

  const filledCount = fields.filter((f) => f.value && f.value.trim().length > 0).length;
  const progressPercent = Math.round((filledCount / (fields.length || 1)) * 100);

  const filteredFields = fields.filter((f) => {
    const matchesSearch =
      f.label.toLowerCase().includes(search.toLowerCase()) ||
      f.value.toLowerCase().includes(search.toLowerCase());
    const matchesType = typeFilter === 'all' || f.type === typeFilter;
    return matchesSearch && matchesType;
  });

  return (
    <div className="flex-1 bg-slate-950 p-6 overflow-y-auto">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header & Progress Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-400" />
                Preenchimento Direto do Formulário
              </h2>
              <p className="text-xs text-slate-400">
                Preencha os campos abaixo com formatação e validações automáticas
              </p>
            </div>

            <button
              onClick={onOpenAutoFill}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-bold rounded-xl text-xs shadow-md shadow-amber-500/20 transition-all"
            >
              <Sparkles className="w-4 h-4 fill-slate-950" />
              Preencher com IA
            </button>
          </div>

          {/* Progress Bar */}
          <div className="space-y-1.5 pt-2 border-t border-slate-800">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-slate-300">Progresso do Preenchimento</span>
              <span className="text-blue-400 font-mono">{progressPercent}%</span>
            </div>
            <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden border border-slate-800">
              <div
                className="bg-gradient-to-r from-blue-600 to-indigo-500 h-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Filter bar */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nome do campo ou valor..."
              className="w-full pl-9 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-blue-500"
          >
            <option value="all">Todos os tipos</option>
            <option value="CPF">CPF</option>
            <option value="RG">RG</option>
            <option value="CNPJ">CNPJ</option>
            <option value="Telefone">Telefone</option>
            <option value="Placa">Placa</option>
            <option value="Data">Data</option>
          </select>
        </div>

        {/* Fields Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredFields.map((field) => {
            const isFilled = field.value && field.value.trim().length > 0;

            return (
              <div
                key={field.id}
                className={`p-4 rounded-xl border transition-all space-y-2 ${
                  isFilled
                    ? 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
                    : 'bg-slate-900/40 border-slate-800/60 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                    {isFilled ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : (
                      <Circle className="w-4 h-4 text-slate-600 shrink-0" />
                    )}
                    {field.label}
                  </label>
                  <span className="text-[10px] font-mono px-2 py-0.5 bg-slate-950 text-blue-400 border border-slate-800 rounded">
                    {field.type}
                  </span>
                </div>

                <input
                  type="text"
                  value={field.value}
                  onChange={(e) => {
                    const masked = formatWithMask(e.target.value, field.type);
                    onUpdateField({ ...field, value: masked });
                  }}
                  placeholder={`Digite ${field.type.toLowerCase()}...`}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-blue-500 font-medium"
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
