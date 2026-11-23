import { useState, useEffect } from 'react';

const HORARIOS_REPROGRAMACION = [
  { valor: '07:00', etiqueta: '07:00 AM' },
  { valor: '07:30', etiqueta: '07:30 AM' },
  { valor: '08:00', etiqueta: '08:00 AM' },
  { valor: '08:30', etiqueta: '08:30 AM' },
  { valor: '09:00', etiqueta: '09:00 AM' },
  { valor: '09:30', etiqueta: '09:30 AM' },
  { valor: '10:00', etiqueta: '10:00 AM' },
  { valor: '10:30', etiqueta: '10:30 AM' },
  { valor: '11:00', etiqueta: '11:00 AM' },
  { valor: '11:30', etiqueta: '11:30 AM' },
  { valor: '12:00', etiqueta: '12:00 PM' },
  { valor: '12:30', etiqueta: '12:30 PM' },
  { valor: '13:00', etiqueta: '01:00 PM' },
  { valor: '13:30', etiqueta: '01:30 PM' },
  { valor: '14:00', etiqueta: '02:00 PM' },
  { valor: '14:30', etiqueta: '02:30 PM' },
  { valor: '15:00', etiqueta: '03:00 PM' },
  { valor: '15:30', etiqueta: '03:30 PM' },
  { valor: '16:00', etiqueta: '04:00 PM' },
  { valor: '16:30', etiqueta: '04:30 PM' },
  { valor: '17:00', etiqueta: '05:00 PM' },
  { valor: '17:30', etiqueta: '05:30 PM' },
  { valor: '18:00', etiqueta: '06:00 PM' },
  { valor: '18:30', etiqueta: '06:30 PM' },
  { valor: '19:00', etiqueta: '07:00 PM' },
];

export function ModalReprogramacion({ cita, onCerrar, onConfirmar, procesando, errorModal }) {
  const ahora = new Date();
  const hoyStr = ahora.toLocaleDateString('en-CA');
  const horaActualStr = `${String(ahora.getHours()).padStart(2, '0')}:${String(ahora.getMinutes()).padStart(2, '0')}`;

  const [nuevaFecha, setNuevaFecha] = useState(hoyStr);
  const [nuevaHora, setNuevaHora] = useState('');

  useEffect(() => {
    if (cita) {
      const fechaInicial = cita.date && cita.date >= hoyStr ? cita.date : hoyStr;
      setNuevaFecha(fechaInicial);
      const horaCita = cita.time ? String(cita.time).slice(0, 5) : '';
      if (fechaInicial === hoyStr && horaCita <= horaActualStr) {
        setNuevaHora('');
      } else {
        setNuevaHora(horaCita);
      }
    }
  }, [cita, hoyStr, horaActualStr]);

  if (!cita) return null;

  const horariosValidos = HORARIOS_REPROGRAMACION.filter((h) => {
    if (!nuevaFecha) return false;
    if (nuevaFecha === hoyStr && h.valor <= horaActualStr) return false;
    return true;
  });

  function manejarEnvio(e) {
    e.preventDefault();
    if (!nuevaFecha || !nuevaHora) return;
    const horaFormateada = nuevaHora.length === 5 ? `${nuevaHora}:00` : nuevaHora;
    onConfirmar(cita.id, nuevaFecha, horaFormateada);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
      <div className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-7 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center border border-sky-200 shrink-0">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" strokeWidth="2"></rect>
                <line x1="16" y1="2" x2="16" y2="6" strokeWidth="2"></line>
                <line x1="8" y1="2" x2="8" y2="6" strokeWidth="2"></line>
                <line x1="3" y1="10" x2="21" y2="10" strokeWidth="2"></line>
              </svg>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-sky-700">
                Turno #{cita.id}
              </span>
              <h3 className="text-lg font-extrabold text-slate-900 leading-tight">
                Reprogramar Cita
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onCerrar}
            disabled={procesando}
            className="text-slate-400 hover:text-slate-700 p-1 rounded-lg transition-colors cursor-pointer"
            aria-label="Cerrar modal"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <line x1="18" y1="6" x2="6" y2="18" strokeWidth="2.2" strokeLinecap="round" />
              <line x1="6" y1="6" x2="18" y2="18" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div className="mb-5 rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 text-xs space-y-1">
          <div className="font-bold text-slate-800">{cita.service_name}</div>
          <div className="text-slate-600">
            Paciente: <strong className="text-slate-800">{cita.client_name}</strong>
          </div>
          <div className="text-slate-500">
            Horario actual: <span className="font-semibold text-slate-700">{cita.date}</span> •{' '}
            <span className="font-semibold text-slate-700">{cita.time ? String(cita.time).slice(0, 5) : ''}</span>
          </div>
        </div>

        <form onSubmit={manejarEnvio} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-600 block">
              Nueva Fecha
            </label>
            <input
              type="date"
              min={hoyStr}
              value={nuevaFecha}
              onChange={(e) => {
                const val = e.target.value;
                setNuevaFecha(val);
                if (val === hoyStr && nuevaHora && nuevaHora <= horaActualStr) {
                  setNuevaHora('');
                }
              }}
              required
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-800 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-100"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Nuevo Horario
              </label>
              <span className="text-[10px] font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded border border-sky-200">
                07:00 AM - 07:00 PM
              </span>
            </div>
            <select
              value={nuevaHora}
              onChange={(e) => setNuevaHora(e.target.value)}
              required
              disabled={!nuevaFecha || horariosValidos.length === 0}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-800 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-100 disabled:bg-slate-100 disabled:text-slate-400"
            >
              <option value="">
                {horariosValidos.length === 0
                  ? '-- No quedan horarios disponibles hoy --'
                  : '-- Selecciona nueva hora --'}
              </option>
              {horariosValidos.map((h) => (
                <option key={h.valor} value={h.valor}>
                  {h.etiqueta}
                </option>
              ))}
            </select>
          </div>

          {errorModal && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs font-semibold text-red-700">
              {errorModal}
            </div>
          )}

          <div className="pt-2 flex gap-3">
            <button
              type="button"
              onClick={onCerrar}
              disabled={procesando}
              className="flex-1 py-2.5 px-4 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={procesando || !nuevaFecha || !nuevaHora}
              className="flex-1 py-2.5 px-4 rounded-xl bg-sky-600 hover:bg-sky-700 text-xs font-bold text-white shadow-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {procesando ? 'Reprogramando...' : 'Guardar Nuevo Horario'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
