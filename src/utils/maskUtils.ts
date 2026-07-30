import { FieldType } from '../types';

export function formatWithMask(value: string, type: FieldType): string {
  if (!value) return '';
  const digits = value.replace(/\D/g, '');

  switch (type) {
    case 'CPF': {
      // 000.000.000-00
      const d = digits.slice(0, 11);
      if (d.length <= 3) return d;
      if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`;
      if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
      return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
    }

    case 'CNPJ': {
      // 00.000.000/0001-00
      const d = digits.slice(0, 14);
      if (d.length <= 2) return d;
      if (d.length <= 5) return `${d.slice(0, 2)}.${d.slice(2)}`;
      if (d.length <= 8) return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5)}`;
      if (d.length <= 12) return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}/${d.slice(8)}`;
      return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}/${d.slice(8, 12)}-${d.slice(12)}`;
    }

    case 'CEP': {
      // 00000-000
      const d = digits.slice(0, 8);
      if (d.length <= 5) return d;
      return `${d.slice(0, 5)}-${d.slice(5)}`;
    }

    case 'Telefone': {
      // (00) 0000-0000
      const d = digits.slice(0, 10);
      if (d.length <= 2) return d ? `(${d}` : '';
      if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
      return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    }

    case 'Celular': {
      // (00) 90000-0000
      const d = digits.slice(0, 11);
      if (d.length <= 2) return d ? `(${d}` : '';
      if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
      return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
    }

    case 'Data': {
      // DD/MM/YYYY
      const d = digits.slice(0, 8);
      if (d.length <= 2) return d;
      if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
      return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
    }

    case 'Hora': {
      // HH:MM
      const d = digits.slice(0, 4);
      if (d.length <= 2) return d;
      return `${d.slice(0, 2)}:${d.slice(2)}`;
    }

    case 'Valor monetário': {
      // R$ 1.234,56
      if (!digits) return '';
      const amount = (parseInt(digits, 10) / 100).toFixed(2);
      const parts = amount.split('.');
      const intPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
      return `R$ ${intPart},${parts[1]}`;
    }

    case 'Placa': {
      // Mercosul (ABC1D23) or Traditional (ABC-1234)
      const clean = value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 7);
      if (clean.length <= 3) return clean;
      if (clean.length === 7 && /[A-Z]{3}[0-9][A-Z0-9][0-9]{2}/.test(clean)) {
        return clean; // Mercosul
      }
      return `${clean.slice(0, 3)}-${clean.slice(3)}`;
    }

    default:
      return value;
  }
}
