import React, { useState } from 'react';
import { useAdmin } from '../../context/AdminContext';
import {
  Printer,
  X,
  Copy,
  Check,
  Calendar,
  UtensilsCrossed,
  Building2,
  FileSpreadsheet,
  Coffee,
  Sun,
  Apple,
  Moon
} from 'lucide-react';
import { MinutaSemanal, MinutaItem } from '../../types';

interface ImprimirMinutaSemanalModalProps {
  isOpen: boolean;
  onClose: () => void;
  minuta: MinutaSemanal;
}

export const ImprimirMinutaSemanalModal: React.FC<ImprimirMinutaSemanalModalProps> = ({
  isOpen,
  onClose,
  minuta
}) => {
  const { activeSede, showToast } = useAdmin();
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const dias = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
  const comidas = [
    { id: 1, nombre: 'Desayuno', icon: <Coffee className="w-3.5 h-3.5 text-[var(--color-pending-text)]" /> },
    { id: 2, nombre: 'Almuerzo', icon: <Sun className="w-3.5 h-3.5 text-[var(--color-pending-text)]" /> },
    { id: 3, nombre: 'Merienda / Once', icon: <Apple className="w-3.5 h-3.5 text-[var(--color-success-text)]" /> },
    { id: 4, nombre: 'Cena', icon: <Moon className="w-3.5 h-3.5 text-[var(--color-special-text)]" /> }
  ];

  const handlePrint = () => {
    window.print();
  };

  const handleCopy = () => {
    let texto = `=======================================================\n`;
    texto += `SAMANYA WELLNESS - MINUTA SEMANAL GERIÁTRICA\n`;
    texto += `SEDE: ${activeSede.nombre} (${activeSede.ciudad})\n`;
    texto += `MINUTA: ${minuta.nombre}\n`;
    texto += `VIGENCIA: Del ${minuta.fechaInicio} al ${minuta.fechaFin}\n`;
    texto += `=======================================================\n\n`;

    dias.forEach((dia, idx) => {
      const diaNum = idx + 1;
      const itemsDia = (minuta.items || []).filter(i => i.diaSemana === diaNum);
      texto += `--- ${dia.toUpperCase()} ---\n`;
      if (itemsDia.length === 0) {
        texto += `Sin preparaciones específicas programadas.\n\n`;
      } else {
        itemsDia.forEach(item => {
          texto += `• [${item.tiempoComidaNombre}]: ${item.platoPrincipal}`;
          if (item.acompanamiento) texto += ` | Acomp: ${item.acompanamiento}`;
          if (item.bebida) texto += ` | Bebida: ${item.bebida}`;
          if (item.postre) texto += ` | Postre: ${item.postre}`;
          if (item.caloriasEstimadas) texto += ` (~${item.caloriasEstimadas} kcal)`;
          if (item.observacionesDietas) texto += ` [DIETAS: ${item.observacionesDietas}]`;
          texto += `\n`;
        });
        texto += `\n`;
      }
    });

    navigator.clipboard.writeText(texto);
    setCopied(true);
    showToast('Menú semanal copiado al portapapeles', 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70  animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-5xl w-full border border-[var(--color-border)] shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header Modal - No impreso */}
        <div className="px-5 py-4 bg-[var(--color-card-bg)] text-[var(--color-text-main)] border-b border-[var(--color-border)] flex items-center justify-between print:hidden shrink-0">
          <h3 className="font-serif text-base font-bold text-[var(--color-text-main)]">
            Ficha Semanal de Minuta Alimentaria
          </h3>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="min-h-[44px] flex items-center gap-1.5 px-3 py-2 bg-[var(--color-page-bg)] hover:bg-[var(--color-surface-subtle)] text-[var(--color-text-sec)] rounded-xl text-xs font-bold transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[var(--color-success-text)]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copiado' : 'Copiar Texto'}</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="min-h-[44px] flex items-center gap-1.5 px-4 py-2 bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary)] text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Imprimir / PDF</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-[var(--color-border)] hover:text-white flex items-center justify-center transition-colors cursor-pointer ml-2"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Contenido Imprimible */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6 print:p-0 print:m-0 print:overflow-visible">
          {/* Encabezado Institucional */}
          <div className="border-b-2 border-[var(--color-primary-dark)] pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[var(--color-primary-dark)] flex items-center justify-center text-white">
                <UtensilsCrossed className="w-6 h-6" />
              </div>
              <div>
                <h1 className="font-serif text-xl font-bold text-[var(--color-primary-dark)] tracking-tight">
                  SAMANYA WELLNESS RESIDENCIAL
                </h1>
                <p className="text-xs font-semibold text-[var(--color-text-sec)]">
                  Protocolo Institucional de Nutrición y Alimentación Geriátrica
                </p>
              </div>
            </div>

            <div className="text-left sm:text-right">
              <div className="text-xs font-bold text-[var(--color-primary-dark)] flex items-center sm:justify-end gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-[var(--color-accent)]" />
                <span>{activeSede.nombre}</span>
              </div>
              <div className="text-[11px] text-[var(--color-text-sec)] font-sans">
                {activeSede.direccion} • {activeSede.ciudad}
              </div>
              <div className="text-[11px] font-bold text-[var(--color-pending-text)] mt-0.5">
                Vigencia: {minuta.fechaInicio} al {minuta.fechaFin}
              </div>
            </div>
          </div>

          {/* Título de la Minuta */}
          <div className="bg-[#FAF9F5] p-4 rounded-2xl border border-[var(--color-border)]">
            <h2 className="font-serif text-base font-bold text-[var(--color-primary-dark)]">
              {minuta.nombre}
            </h2>
            {minuta.descripcion && (
              <p className="text-xs text-[var(--color-text-sec)] mt-1">
                {minuta.descripcion}
              </p>
            )}
          </div>

          {/* Matriz Semanal por Días */}
          <div className="space-y-4">
            {dias.map((dia, idx) => {
              const diaNum = idx + 1;
              const itemsDia = (minuta.items || []).filter(i => i.diaSemana === diaNum);

              return (
                <div key={dia} className="border border-[var(--color-border)] rounded-2xl overflow-hidden break-inside-avoid">
                  <div className="bg-[var(--color-primary-dark)] text-white px-4 py-2 flex items-center justify-between">
                    <span className="font-serif font-bold text-sm text-[var(--color-accent)]">{dia}</span>
                    <span className="text-[11px] text-white/80 font-sans">
                      {itemsDia.length} preparaciones programadas
                    </span>
                  </div>

                  <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-[#FAF9F5]/40">
                    {comidas.map(tc => {
                      const item = itemsDia.find(i => i.idTiempoComida === tc.id);

                      return (
                        <div
                          key={tc.id}
                          className="bg-white p-3 rounded-xl border border-[var(--color-border)] space-y-1.5 flex flex-col justify-between"
                        >
                          <div>
                            <div className="flex items-center justify-between border-b border-[var(--color-border)]/60 pb-1 mb-1.5">
                              <span className="text-[10px] font-bold text-[var(--color-primary-dark)] uppercase tracking-wider flex items-center gap-1 font-sans">
                                {tc.icon}
                                <span>{tc.nombre}</span>
                              </span>
                              {item?.caloriasEstimadas && (
                                <span className="text-[10px] text-[var(--color-text-sec)] font-sans">
                                  ~{item.caloriasEstimadas} kcal
                                </span>
                              )}
                            </div>

                            {item ? (
                              <div className="space-y-1">
                                <div className="text-xs font-bold text-[var(--color-primary-dark)]">
                                  {item.platoPrincipal}
                                </div>
                                {item.acompanamiento && (
                                  <div className="text-[10px] text-[var(--color-text-sec)]">
                                    <strong>Acomp:</strong> {item.acompanamiento}
                                  </div>
                                )}
                                {item.bebida && (
                                  <div className="text-[10px] text-[var(--color-text-sec)]">
                                    <strong>Bebida:</strong> {item.bebida}
                                  </div>
                                )}
                                {item.postre && (
                                  <div className="text-[10px] text-[var(--color-text-sec)]">
                                    <strong>Postre:</strong> {item.postre}
                                  </div>
                                )}
                              </div>
                            ) : (
                              <div className="text-[10px] text-[var(--color-text-sec)] italic py-2">
                                Menú estándar de ciclo
                              </div>
                            )}
                          </div>

                          {item?.observacionesDietas && (
                            <div className="mt-2 pt-1 border-t border-[var(--color-pending-border)] text-[10px] text-[var(--color-pending-text)] bg-[var(--color-pending-bg)] px-2 py-1 rounded-md font-medium">
                              {item.observacionesDietas}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Nota al pie y firmas */}
          <div className="pt-4 border-t border-[var(--color-border)] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--color-text-sec)]">
            <div>
              <p className="font-semibold text-[var(--color-primary-dark)]">Indicaciones Importantes para el Personal de Servicio:</p>
              <p className="text-[11px]">
                Adaptar texturas (puré, papilla, líquido espesado) según la tarjeta de dieta visible en cada bandeja.
              </p>
            </div>
            <div className="flex items-center gap-8 text-center pt-4 sm:pt-0">
              <div className="border-t border-[var(--color-border)] w-36 pt-1 text-[10px]">
                Nutricionista Dietista
              </div>
              <div className="border-t border-[var(--color-border)] w-36 pt-1 text-[10px]">
                Jefe de Cocina
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
