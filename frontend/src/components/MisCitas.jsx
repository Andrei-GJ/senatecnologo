import { useState, useEffect, useMemo, useCallback } from 'react';
import { ModalReprogramacion } from './ModalReprogramacion';

// Formato de moneda para Colombia (COP)
function formatearPrecio(precio) {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(precio || 0);
}

// Formato de fecha en español
function formatearFecha(fechaStr) {
  if (!fechaStr) return 'Fecha por definir';
  try {
    const partes = fechaStr.split('-');
    if (partes.length === 3) {
      const fecha = new Date(Number(partes[0]), Number(partes[1]) - 1, Number(partes[2]));
      return fecha.toLocaleDateString('es-CO', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    }
    return fechaStr;
  } catch {
    return fechaStr;
  }
}

// Formato de hora en 12h (AM/PM)
function formatearHora(horaStr) {
  if (!horaStr) return '';
  const partes = horaStr.split(':');
  if (partes.length >= 2) {
    const horas = Number(partes[0]);
    const minutos = partes[1];
    const ampm = horas >= 12 ? 'PM' : 'AM';
    const horas12 = horas % 12 || 12;
    return `${horas12}:${minutos} ${ampm}`;
  }
  return horaStr;
}

// Componente Badge de Estado con microbordes y contraste semántico
function BadgeEstado({ status }) {
  const configs = {
    pending: {
      label: 'Pendiente',
      clases: 'bg-amber-50 text-amber-700 border border-amber-200/60',
      icono: (
        <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="10" strokeWidth="2"></circle>
          <polyline points="12 6 12 12 16 14" strokeWidth="2"></polyline>
        </svg>
      ),
    },
    confirmed: {
      label: 'Confirmada',
      clases: 'bg-sky-50 text-sky-700 border border-sky-200/60',
      icono: (
        <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7"></path>
        </svg>
      ),
    },
    completed: {
      label: 'Completada',
      clases: 'bg-emerald-50 text-emerald-700 border border-emerald-200/60',
      icono: (
        <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
        </svg>
      ),
    },
    cancelled: {
      label: 'Cancelada',
      clases: 'bg-slate-100 text-slate-500 border border-slate-200',
      icono: (
        <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="10" strokeWidth="2"></circle>
          <line x1="15" y1="9" x2="9" y2="15" strokeWidth="2"></line>
          <line x1="9" y1="9" x2="15" y2="15" strokeWidth="2"></line>
        </svg>
      ),
    },
  };

  const actual = configs[status] || configs.pending;

  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${actual.clases}`}>
      {actual.icono}
      {actual.label}
    </span>
  );
}

// Modal de confirmación para cancelar cita
function ModalConfirmacion({ cita, onConfirmar, onCerrar, procesando }) {
  if (!cita) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-slate-100 animate-in zoom-in-95 duration-200">
        <div className="h-12 w-12 rounded-2xl bg-red-50 text-red-500 flex items-center justify-center mx-auto mb-4 border border-red-100">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10" strokeWidth="2"></circle>
            <line x1="12" y1="8" x2="12" y2="12" strokeWidth="2"></line>
            <line x1="12" y1="16" x2="12.01" y2="16" strokeWidth="2"></line>
          </svg>
        </div>
        <h3 className="text-lg font-bold text-slate-900 text-center">¿Deseas cancelar esta cita?</h3>
        <p className="mt-2 text-sm text-slate-500 text-center">
          Estás por cancelar tu cita de <strong className="text-slate-800">{cita.service_name}</strong> programada para el{' '}
          <span className="font-semibold text-slate-700">{formatearFecha(cita.date)}</span> a las{' '}
          <span className="font-semibold text-slate-700">{formatearHora(cita.time)}</span>.
        </p>
        <p className="mt-2 text-xs text-slate-400 text-center">
          El turno quedará liberado para otros pacientes que lo necesiten.
        </p>

        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={onCerrar}
            disabled={procesando}
            className="flex-1 py-3 px-4 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
          >
            Mantener Cita
          </button>
          <button
            type="button"
            onClick={onConfirmar}
            disabled={procesando}
            className="flex-1 py-3 px-4 rounded-xl bg-red-600 text-sm font-semibold text-white hover:bg-red-700 shadow-sm transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {procesando ? 'Cancelando...' : 'Sí, Cancelar'}
          </button>
        </div>
      </div>
    </div>
  );
}

// Componente para calificar la satisfacción del paciente (Exclusivo para la vista del cliente tras completar la cita)
function CalificadorSatisfaccion({ cita, onGuardarSatisfaccion, guardando }) {
  const [rating, setRating] = useState(cita.satisfaction_rating || 0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comentario, setComentario] = useState(cita.satisfaction_comment || '');
  const [editando, setEditando] = useState(!cita.satisfaction_rating);

  const etiquetas = {
    1: 'Muy insatisfecho',
    2: 'Insatisfecho',
    3: 'Neutral / Aceptable',
    4: 'Satisfecho',
    5: 'Muy satisfecho / Excelente',
  };

  const valorActivo = hoverRating || rating;

  async function alEnviar(e) {
    e.preventDefault();
    if (!rating) return;
    const ok = await onGuardarSatisfaccion(cita.id, rating, comentario);
    if (ok) setEditando(false);
  }

  // Si ya tiene calificación y no está en modo edición, mostrar tarjeta resumida
  if (cita.satisfaction_rating && !editando) {
    return (
      <div className="mt-3.5 pt-3.5 border-t border-slate-200/80 bg-emerald-50/70 rounded-xl p-3 border border-emerald-200/60">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
            <svg className="w-4 h-4 text-emerald-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
            <span>Tu Calificación de Satisfacción:</span>
          </div>
          <button
            type="button"
            onClick={() => setEditando(true)}
            className="text-[11px] font-semibold text-emerald-700 hover:text-emerald-900 underline cursor-pointer"
          >
            Modificar
          </button>
        </div>

        <div className="mt-2 flex items-center gap-2">
          <div className="flex text-amber-400">
            {[1, 2, 3, 4, 5].map((estrella) => (
              <svg
                key={estrella}
                className={`w-4 h-4 ${estrella <= cita.satisfaction_rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`}
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            ))}
          </div>
          <span className="text-xs font-bold text-slate-800">
            {cita.satisfaction_rating} de 5 ({etiquetas[cita.satisfaction_rating] || ''})
          </span>
        </div>

        {cita.satisfaction_comment && (
          <p className="mt-1.5 text-xs text-slate-600 italic bg-white/70 p-2 rounded-lg border border-emerald-100">
            "{cita.satisfaction_comment}"
          </p>
        )}
      </div>
    );
  }

  // Formulario interactivo de calificación apenas termina la cita
  return (
    <form onSubmit={alEnviar} className="mt-3.5 pt-3.5 border-t border-slate-200/80 bg-amber-50/60 rounded-xl p-3.5 border border-amber-200/70">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <svg className="w-4 h-4 text-amber-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
          <span className="text-xs font-bold text-amber-900">
            ¡Tu cita finalizó! Califica tu satisfacción:
          </span>
        </div>
        {cita.satisfaction_rating && (
          <button
            type="button"
            onClick={() => setEditando(false)}
            className="text-[11px] text-slate-500 hover:text-slate-800 cursor-pointer"
          >
            Cancelar
          </button>
        )}
      </div>

      {/* Selector de estrellas */}
      <div className="mt-2.5 flex items-center gap-2">
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((estrella) => (
            <button
              key={estrella}
              type="button"
              onClick={() => setRating(estrella)}
              onMouseEnter={() => setHoverRating(estrella)}
              onMouseLeave={() => setHoverRating(0)}
              className="p-1 text-slate-300 hover:scale-110 transition-transform focus:outline-none cursor-pointer"
              title={`${estrella} estrella(s) - ${etiquetas[estrella]}`}
            >
              <svg
                className={`w-6 h-6 ${estrella <= valorActivo ? 'fill-amber-400 text-amber-400 drop-shadow-xs' : 'text-slate-300 fill-slate-200'}`}
                viewBox="0 0 20 20"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            </button>
          ))}
        </div>
        <span className="text-xs font-bold text-amber-900">
          {valorActivo > 0 ? etiquetas[valorActivo] : 'Selecciona una estrella'}
        </span>
      </div>

      <div className="mt-2.5">
        <textarea
          rows={2}
          value={comentario}
          onChange={(e) => setComentario(e.target.value)}
          placeholder="¿Qué te pareció la atención? Comentario opcional..."
          maxLength={300}
          className="w-full text-xs p-2.5 rounded-lg border border-amber-300 bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400 resize-none shadow-2xs"
        />
      </div>

      <div className="mt-2 flex justify-end">
        <button
          type="submit"
          disabled={!rating || guardando}
          className="px-3.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs transition-colors shadow-xs disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {guardando ? 'Guardando...' : 'Enviar Calificación'}
        </button>
      </div>
    </form>
  );
}

// Bloque de observaciones para la vista del paciente (Cliente)
// Regla: El paciente ve y edita sus observaciones, pero NUNCA ve las notas del doctor
function SeccionObservacionesPaciente({ cita, onGuardarNotas, guardando }) {
  const [editando, setEditando] = useState(false);
  const [texto, setTexto] = useState(cita.client_notes || '');

  async function alGuardar() {
    const ok = await onGuardarNotas(cita.id, { client_notes: texto });
    if (ok) setEditando(false);
  }

  return (
    <div className="mt-3.5 pt-3.5 border-t border-slate-200/80">
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
          <svg className="w-3.5 h-3.5 text-sky-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
          </svg>
          Mis Observaciones (Paciente)
        </span>
        {!editando && (
          <button
            type="button"
            onClick={() => {
              setTexto(cita.client_notes || '');
              setEditando(true);
            }}
            className="text-[11px] font-semibold text-sky-600 hover:text-sky-800 cursor-pointer"
          >
            {cita.client_notes ? 'Editar' : '+ Agregar'}
          </button>
        )}
      </div>

      {editando ? (
        <div className="space-y-2">
          <textarea
            rows={2}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Escribe tus síntomas, dudas o indicaciones para el doctor..."
            maxLength={400}
            className="w-full text-xs p-2.5 rounded-lg border border-sky-300 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-200 resize-none shadow-2xs"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditando(false)}
              disabled={guardando}
              className="px-2.5 py-1 text-xs text-slate-600 hover:bg-slate-100 rounded-lg font-medium cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={alGuardar}
              disabled={guardando}
              className="px-3 py-1 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
            >
              {guardando ? 'Guardando...' : 'Guardar'}
            </button>
          </div>
        </div>
      ) : (
        <p className={`text-xs p-2.5 rounded-lg border ${
          cita.client_notes 
            ? 'bg-sky-50/50 border-sky-100 text-slate-700 font-medium' 
            : 'bg-slate-50 border-slate-100 text-slate-400 italic'
        }`}>
          {cita.client_notes || 'No has registrado observaciones para esta cita.'}
        </p>
      )}
    </div>
  );
}

// Bloque de observaciones para la vista del odontólogo (Agenda Médica)
// Regla: El doctor sí puede ver lo que dijo el cliente, y puede registrar sus notas clínicas
function SeccionObservacionesDoctor({
  cita,
  onGuardarNotas,
  guardando,
  onActualizarEstado,
  completando,
}) {
  const [editandoClinica, setEditandoClinica] = useState(false);
  const [textoClinico, setTextoClinico] = useState(cita.dentist_notes || '');

  async function alGuardarNotasClinicas() {
    const ok = await onGuardarNotas(cita.id, { dentist_notes: textoClinico });
    if (ok) setEditandoClinica(false);
  }

  return (
    <div className="mt-3.5 pt-3.5 border-t border-slate-200/80 space-y-3">
      {/* 1. Lo que dijo el cliente (Visible para el doctor) */}
      <div className="bg-sky-50/70 border border-sky-200/80 rounded-xl p-3">
        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-sky-800 mb-1">
          <svg className="w-3.5 h-3.5 text-sky-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
          Observaciones del Paciente:
        </div>
        <p className="text-xs text-slate-700 font-medium">
          {cita.client_notes ? (
            <span>"{cita.client_notes}"</span>
          ) : (
            <span className="text-slate-400 italic">El paciente no registró observaciones previas.</span>
          )}
        </p>
      </div>

      {/* 2. Lo que dijo el doctor (Notas clínicas médicas) */}
      <div className="bg-teal-50/70 border border-teal-200/80 rounded-xl p-3">
        <div className="flex items-center justify-between gap-2 mb-1">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-teal-800">
            <svg className="w-3.5 h-3.5 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Mis Notas Clínicas (Doctor):
          </div>
          {!editandoClinica && (
            <button
              type="button"
              onClick={() => {
                setTextoClinico(cita.dentist_notes || '');
                setEditandoClinica(true);
              }}
              className="text-[11px] font-semibold text-teal-700 hover:text-teal-900 cursor-pointer"
            >
              {cita.dentist_notes ? 'Editar' : '+ Registrar nota médica'}
            </button>
          )}
        </div>

        {editandoClinica ? (
          <div className="space-y-2 mt-2">
            <textarea
              rows={3}
              value={textoClinico}
              onChange={(e) => setTextoClinico(e.target.value)}
              placeholder="Escribe diagnóstico, procedimiento realizado o recomendaciones clínicas para esta consulta..."
              maxLength={800}
              className="w-full text-xs p-2.5 rounded-lg border border-teal-300 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-200 resize-none shadow-2xs"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditandoClinica(false)}
                disabled={guardando}
                className="px-2.5 py-1 text-xs text-slate-600 hover:bg-slate-100 rounded-lg font-medium cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={alGuardarNotasClinicas}
                disabled={guardando}
                className="px-3 py-1 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
              >
                {guardando ? 'Guardando...' : 'Guardar Nota'}
              </button>
            </div>
          </div>
        ) : (
          <p className="text-xs text-slate-700 font-medium">
            {cita.dentist_notes ? (
              <span>{cita.dentist_notes}</span>
            ) : (
              <span className="text-slate-400 italic">No has registrado notas clínicas en este turno.</span>
            )}
          </p>
        )}
      </div>

      {/* Botón para que el doctor complete la atención médica en cualquier momento */}
      {(cita.status === 'pending' || cita.status === 'confirmed') && (
        <div className="pt-1 flex justify-end">
          <button
            type="button"
            onClick={() => onActualizarEstado(cita.id, 'completed')}
            disabled={completando}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-sm cursor-pointer disabled:opacity-50"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
            </svg>
            <span>{completando ? 'Guardando...' : 'Marcar Consulta como Completada'}</span>
          </button>
        </div>
      )}
    </div>
  );
}

// Tarjeta individual de cita
function TarjetaCita({
  cita,
  onSolicitarCancelacion,
  onSolicitarReprogramacion,
  onDescargarPdf,
  descargandoPdf,
  esAgendaMedica,
  onGuardarNotas,
  guardandoNotas,
  onGuardarSatisfaccion,
  guardandoSatisfaccion,
  onActualizarEstado,
  actualizandoEstado,
}) {
  const puedeCancelar = cita.status === 'pending' || cita.status === 'confirmed';
  const puedeCompletar = cita.status === 'pending' || cita.status === 'confirmed';
  const puedeReprogramar = esAgendaMedica && cita.status !== 'completed';

  return (
    <div className="bg-white shadow-md border-2 border-slate-300 rounded-2xl p-6 transition-all hover:shadow-lg hover:border-sky-500 flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <span className="text-[11px] font-bold text-sky-700 tracking-wider uppercase">
              Turno #{cita.id}
            </span>
            <h4 className="text-lg font-bold text-slate-900 leading-snug mt-0.5">
              {cita.service_name}
            </h4>
          </div>
          <div className="flex flex-col items-end gap-1.5">
            <BadgeEstado status={cita.status} />

            {/* Acciones Rápidas de Autonomía Médica para el Odontólogo */}
            {esAgendaMedica && (
              <div className="flex flex-wrap items-center justify-end gap-1.5 mt-1">
                {cita.status === 'pending' && (
                  <button
                    type="button"
                    onClick={() => onActualizarEstado(cita.id, 'confirmed')}
                    disabled={actualizandoEstado}
                    className="px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 font-bold text-[11px] transition-colors border border-sky-200 cursor-pointer disabled:opacity-50"
                    title="Confirmar cita"
                  >
                    Confirmar
                  </button>
                )}

                {puedeCompletar && (
                  <button
                    type="button"
                    onClick={() => onActualizarEstado(cita.id, 'completed')}
                    disabled={actualizandoEstado}
                    className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] transition-all shadow-xs cursor-pointer disabled:opacity-50 flex items-center gap-1"
                    title="Completar y finalizar consulta odontológica"
                  >
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                    </svg>
                    <span>{actualizandoEstado ? 'Guardando...' : 'Completar Cita'}</span>
                  </button>
                )}

                {puedeReprogramar && (
                  <button
                    type="button"
                    onClick={() => onSolicitarReprogramacion(cita)}
                    disabled={actualizandoEstado}
                    className="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold text-[11px] transition-colors border border-amber-200 cursor-pointer disabled:opacity-50"
                    title="Reprogramar fecha y hora de la cita"
                  >
                    Reprogramar
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Detalles de fecha, hora y odontólogo tratante */}
        <div className="bg-slate-100/90 rounded-xl p-3.5 space-y-2.5 border border-slate-300">
          <div className="flex items-center gap-2.5 text-xs text-slate-700 font-medium">
            <svg className="w-4 h-4 text-sky-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" strokeWidth="2"></rect>
              <line x1="16" y1="2" x2="16" y2="6"></line>
              <line x1="8" y1="2" x2="8" y2="6"></line>
              <line x1="3" y1="10" x2="21" y2="10"></line>
            </svg>
            <span className="capitalize">{formatearFecha(cita.date)}</span>
          </div>

          <div className="flex items-center gap-2.5 text-xs text-slate-700 font-medium">
            <svg className="w-4 h-4 text-sky-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="10" strokeWidth="2"></circle>
              <polyline points="12 6 12 12 16 14" strokeWidth="2"></polyline>
            </svg>
            <span>{formatearHora(cita.time)}</span>
          </div>

          {/* Odontólogo tratante (para vista de pacientes) */}
          {!esAgendaMedica && (
            <div className="flex items-center gap-2.5 text-xs text-slate-700 font-medium pt-1 border-t border-slate-200/60">
              <svg className="w-4 h-4 text-sky-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              {cita.dentist_name ? (
                <span>
                  Odontólogo: <strong className="text-slate-900 font-semibold">{cita.dentist_name.startsWith('Dr') ? cita.dentist_name : `Dr. ${cita.dentist_name}`}</strong>
                </span>
              ) : (
                <span className="text-slate-500">
                  Odontólogo: <span className="italic text-slate-400">Por asignar</span>
                </span>
              )}
            </div>
          )}

          {/* Información del paciente (si es vista de agenda del odontólogo) */}
          {esAgendaMedica && (
            <div className="flex items-center gap-2.5 text-xs text-slate-700 font-medium pt-1 border-t border-slate-200/60">
              <svg className="w-4 h-4 text-teal-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <span>
                Paciente: <strong className="text-slate-900 font-semibold">{cita.client_name || 'Paciente'}</strong>
              </span>
            </div>
          )}

          <div className="flex items-center justify-between pt-1 border-t border-slate-200/60 text-xs">
            <span className="text-slate-500">Valor Estimado:</span>
            <span className="font-bold text-slate-900">{formatearPrecio(cita.service_price)}</span>
          </div>
        </div>

        {/* Sección de Observaciones según el rol activo */}
        {!esAgendaMedica ? (
          <SeccionObservacionesPaciente
            cita={cita}
            onGuardarNotas={onGuardarNotas}
            guardando={guardandoNotas}
          />
        ) : (
          <SeccionObservacionesDoctor
            cita={cita}
            onGuardarNotas={onGuardarNotas}
            guardando={guardandoNotas}
            onActualizarEstado={onActualizarEstado}
            completando={actualizandoEstado}
          />
        )}

        {/* Autonomía del Paciente: Finalizar / Marcar Cita como Completada para habilitar calificación */}
        {!esAgendaMedica && puedeCompletar && (
          <div className="mt-4 pt-3.5 border-t border-slate-200/80">
            <button
              type="button"
              onClick={() => onActualizarEstado(cita.id, 'completed')}
              disabled={actualizandoEstado}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-xs cursor-pointer disabled:opacity-50"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
              </svg>
              <span>{actualizandoEstado ? 'Finalizando consulta...' : 'Finalizar / Marcar Cita como Completada'}</span>
            </button>
          </div>
        )}

        {/* Sección de Satisfacción: Solo para el cliente cuando la cita termina (completed) */}
        {!esAgendaMedica && cita.status === 'completed' && (
          <CalificadorSatisfaccion
            cita={cita}
            onGuardarSatisfaccion={onGuardarSatisfaccion}
            guardando={guardandoSatisfaccion}
          />
        )}
      </div>

      <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2.5">
        <span className="text-[11px] text-slate-400">
          Agendada el {cita.created_at ? cita.created_at.split('T')[0] : 'recientemente'}
        </span>

        <div className="flex flex-wrap items-center gap-2">
          {/* Botón Descargar Comprobante PDF */}
          <button
            type="button"
            onClick={() => onDescargarPdf(cita.id)}
            disabled={descargandoPdf}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:text-sky-900 bg-sky-50 hover:bg-sky-100/90 py-1.5 px-3 rounded-lg transition-colors border border-sky-200/60 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 cursor-pointer"
            title="Descargar Comprobante Oficial en PDF"
          >
            <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span>{descargandoPdf ? 'Descargando...' : 'Comprobante (PDF)'}</span>
          </button>

          {puedeCancelar && (
            <button
              type="button"
              onClick={() => onSolicitarCancelacion(cita)}
              className="text-xs font-semibold text-red-500 hover:text-red-700 hover:bg-red-50 py-1.5 px-2.5 rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400 cursor-pointer"
            >
              Cancelar Cita
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// Vista principal de Mis Citas para el paciente y Agenda Médica para el Odontólogo
export function MisCitas({
  token,
  usuario,
  esAgendaMedica = false,
  apiBaseUrl,
  onIrAgendar,
}) {
  const [citas, setCitas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [filtroEstado, setFiltroEstado] = useState('todas');
  const [citaACancelar, setCitaACancelar] = useState(null);
  const [cancelando, setCancelando] = useState(false);
  const [citaAReprogramar, setCitaAReprogramar] = useState(null);
  const [reprogramando, setReprogramando] = useState(false);
  const [errorReprogramacion, setErrorReprogramacion] = useState(null);
  const [mensajeExito, setMensajeExito] = useState(null);
  const [descargandoPdfId, setDescargandoPdfId] = useState(null);
  const [guardandoNotasId, setGuardandoNotasId] = useState(null);
  const [guardandoSatisfaccionId, setGuardandoSatisfaccionId] = useState(null);
  const [completandoId, setCompletandoId] = useState(null);

  const cargarCitas = useCallback(async () => {
    if (!token) {
      setCargando(false);
      return;
    }
    setError(null);
    try {
      const res = await fetch(`${apiBaseUrl}/appointments`, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        throw new Error('No fue posible cargar tus citas odontológicas.');
      }

      const datos = await res.json();
      setCitas(datos);
    } catch (err) {
      setError(err.message || 'Error de conexión con el servidor.');
    } finally {
      setCargando(false);
    }
  }, [token, apiBaseUrl]);

  // Descargar comprobante oficial en formato PDF
  async function descargarComprobante(citaId) {
    setDescargandoPdfId(citaId);
    setError(null);
    try {
      const res = await fetch(`${apiBaseUrl}/appointments/${citaId}/pdf`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        let detalle = 'Error al descargar el comprobante.';
        try {
          const errData = await res.json();
          if (errData.detail) detalle = errData.detail;
        } catch {
          // Mantener mensaje genérico
        }
        throw new Error(detalle);
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const enlace = document.createElement('a');
      enlace.href = url;
      enlace.download = `comprobante_cita_${citaId}.pdf`;
      document.body.appendChild(enlace);
      enlace.click();
      enlace.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message || 'No fue posible descargar el comprobante de cita.');
    } finally {
      setDescargandoPdfId(null);
    }
  }

  // Cargar citas al montar
  useEffect(() => {
    setCargando(true);
    cargarCitas();
  }, [cargarCitas]);

  // Manejar cancelación de cita vía PATCH /api/appointments/{id}/cancel
  async function confirmarCancelacion() {
    if (!citaACancelar) return;
    setCancelando(true);
    try {
      const res = await fetch(`${apiBaseUrl}/appointments/${citaACancelar.id}/cancel`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.detail || 'No se pudo cancelar la cita.');
      }

      const citaActualizada = await res.json();
      setCitas(prevCitas =>
        prevCitas.map(c => (c.id === citaActualizada.id ? citaActualizada : c))
      );

      setCitaACancelar(null);
      setMensajeExito(`Tu cita para ${citaActualizada.service_name} fue cancelada exitosamente.`);
      setTimeout(() => setMensajeExito(null), 5000);
    } catch (err) {
      setError(err.message);
    } finally {
      setCancelando(false);
    }
  }

  // Guardar observaciones según el rol activo
  async function guardarNotas(citaId, payloadNotas) {
    setGuardandoNotasId(citaId);
    setError(null);
    try {
      const res = await fetch(`${apiBaseUrl}/appointments/${citaId}/notes`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payloadNotas),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.detail || 'Error al guardar las observaciones.');
      }

      const citaActualizada = await res.json();
      setCitas(prev => prev.map(c => (c.id === citaActualizada.id ? citaActualizada : c)));
      setMensajeExito('Observaciones actualizadas con éxito.');
      setTimeout(() => setMensajeExito(null), 4000);
      return true;
    } catch (err) {
      setError(err.message || 'No fue posible guardar las observaciones.');
      return false;
    } finally {
      setGuardandoNotasId(null);
    }
  }

  // Registrar calificación de satisfacción (exclusivo para paciente)
  async function calificarSatisfaccion(citaId, rating, comment) {
    setGuardandoSatisfaccionId(citaId);
    setError(null);
    try {
      const res = await fetch(`${apiBaseUrl}/appointments/${citaId}/satisfaction`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ rating, comment }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.detail || 'Error al enviar la calificación.');
      }

      const citaActualizada = await res.json();
      setCitas(prev => prev.map(c => (c.id === citaActualizada.id ? citaActualizada : c)));
      setMensajeExito('¡Gracias por calificar tu atención odontológica! Tu opinión es muy valiosa.');
      setTimeout(() => setMensajeExito(null), 5000);
      return true;
    } catch (err) {
      setError(err.message || 'No fue posible registrar la calificación.');
      return false;
    } finally {
      setGuardandoSatisfaccionId(null);
    }
  }

  // Autonomía de estados: Confirmar, Completar o Cancelar cita
  async function actualizarEstadoCita(citaId, nuevoEstado) {
    setCompletandoId(citaId);
    setError(null);
    try {
      const res = await fetch(`${apiBaseUrl}/appointments/${citaId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nuevoEstado }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.detail || 'Error al actualizar el estado de la cita.');
      }

      const citaActualizada = await res.json();
      setCitas(prev => prev.map(c => (c.id === citaActualizada.id ? citaActualizada : c)));
      await cargarCitas();

      if (!esAgendaMedica && nuevoEstado === 'completed' && (filtroEstado === 'pending' || filtroEstado === 'confirmed')) {
        setFiltroEstado('todas');
      }

      const etiquetas = {
        completed: 'completada con éxito',
        confirmed: 'confirmada',
        cancelled: 'cancelada',
      };
      setMensajeExito(`Cita #${citaActualizada.id} ${etiquetas[nuevoEstado] || nuevoEstado}.`);
      setTimeout(() => setMensajeExito(null), 4000);
      return true;
    } catch (err) {
      setError(err.message || 'No fue posible actualizar el estado de la cita médica.');
      return false;
    } finally {
      setCompletandoId(null);
    }
  }

  // Reprogramación de cita médica (solo odontólogo)
  async function confirmarReprogramacion(citaId, nuevaFecha, nuevaHora) {
    setReprogramando(true);
    setErrorReprogramacion(null);
    try {
      const res = await fetch(`${apiBaseUrl}/appointments/${citaId}/reschedule`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ date: nuevaFecha, time: nuevaHora }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.detail || 'No fue posible reprogramar la cita.');
      }

      const citaActualizada = await res.json();
      setCitas(prev => prev.map(c => (c.id === citaActualizada.id ? citaActualizada : c)));
      setCitaAReprogramar(null);
      setMensajeExito(
        `Cita #${citaActualizada.id} reprogramada para el ${citaActualizada.date} a las ${String(citaActualizada.time).slice(0, 5)}.`
      );
      setTimeout(() => setMensajeExito(null), 5000);
    } catch (err) {
      setErrorReprogramacion(err.message || 'Error al reprogramar la cita.');
    } finally {
      setReprogramando(false);
    }
  }

  // Filtrado de citas
  const citasFiltradas = useMemo(() => {
    const lista = Array.isArray(citas) ? citas : [];
    if (filtroEstado === 'todas') return lista;
    return lista.filter(c => c.status === filtroEstado);
  }, [citas, filtroEstado]);

  // Conteos para tabs
  const conteoPendientes = useMemo(() => (Array.isArray(citas) ? citas.filter(c => c.status === 'pending').length : 0), [citas]);
  const conteoConfirmadas = useMemo(() => (Array.isArray(citas) ? citas.filter(c => c.status === 'confirmed').length : 0), [citas]);

  // Estado de carga inicial
  if (cargando) {
    return (
      <div className="mx-auto max-w-6xl px-6 py-12">
        <div className="mb-8 animate-pulse">
          <div className="h-8 w-48 bg-slate-200 rounded-lg mb-2"></div>
          <div className="h-4 w-72 bg-slate-100 rounded-lg"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-56 bg-white rounded-2xl border border-slate-100 p-6 animate-pulse space-y-4">
              <div className="h-4 w-24 bg-slate-100 rounded"></div>
              <div className="h-6 w-3/4 bg-slate-200 rounded"></div>
              <div className="h-24 bg-slate-50 rounded-xl"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      {/* Cabecera de la sección */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <span className={`text-xs font-bold uppercase tracking-widest ${esAgendaMedica ? 'text-teal-600' : 'text-sky-600'}`}>
            {esAgendaMedica ? 'Agenda Médica Profesional' : 'Portal del Paciente'}
          </span>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
            {esAgendaMedica ? 'Mi Agenda de Consultas' : 'Mis Citas Odontológicas'}
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            {esAgendaMedica
              ? 'Supervisa tus pacientes asignados, horarios de atención y emite comprobantes clínicos.'
              : 'Consulta el historial, estado y detalles de tus turnos clínicos programados.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onIrAgendar}
          className={`self-start sm:self-auto inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold text-white shadow-md transition-all active:scale-95 focus:outline-none focus-visible:ring-2 cursor-pointer ${
            esAgendaMedica
              ? 'bg-teal-600 shadow-teal-100 hover:bg-teal-700 focus-visible:ring-teal-500'
              : 'bg-sky-500 shadow-sky-100 hover:bg-sky-600 focus-visible:ring-sky-500'
          }`}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <line x1="12" y1="5" x2="12" y2="19" strokeWidth="2.5" strokeLinecap="round"></line>
            <line x1="5" y1="12" x2="19" y2="12" strokeWidth="2.5" strokeLinecap="round"></line>
          </svg>
          {esAgendaMedica ? 'Agendar Cita a Paciente' : 'Agendar Nueva Cita'}
        </button>
      </div>

      {/* Banner de mensaje de éxito */}
      {mensajeExito && (
        <div className="mb-6 rounded-2xl bg-emerald-50 border border-emerald-200/70 p-4 text-emerald-800 text-xs font-semibold flex items-center justify-between gap-3 animate-in fade-in duration-300">
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4 text-emerald-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7"></path>
            </svg>
            <span>{mensajeExito}</span>
          </div>
          <button
            onClick={() => setMensajeExito(null)}
            className="text-emerald-600 hover:text-emerald-900 text-sm font-bold"
          >
            &times;
          </button>
        </div>
      )}

      {/* Banner de error */}
      {error && (
        <div className="mb-6 rounded-2xl bg-red-50 border border-red-200/70 p-4 text-red-700 text-xs font-semibold flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4 text-red-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="10" strokeWidth="2"></circle>
              <line x1="12" y1="8" x2="12" y2="12" strokeWidth="2"></line>
              <line x1="12" y1="16" x2="12.01" y2="16" strokeWidth="2"></line>
            </svg>
            <span>{error}</span>
          </div>
          <button onClick={() => setError(null)} className="text-red-500 hover:text-red-800 text-sm font-bold">
            &times;
          </button>
        </div>
      )}

      {/* Filtros rápidos por estado */}
      {citas.length > 0 && (
        <div className="flex items-center gap-2 pb-6 overflow-x-auto">
          <button
            type="button"
            onClick={() => setFiltroEstado('todas')}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
              filtroEstado === 'todas'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/70'
            }`}
          >
            Todas ({citas.length})
          </button>
          <button
            type="button"
            onClick={() => setFiltroEstado('pending')}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
              filtroEstado === 'pending'
                ? 'bg-amber-500 text-white shadow-sm'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/70'
            }`}
          >
            Pendientes ({conteoPendientes})
          </button>
          <button
            type="button"
            onClick={() => setFiltroEstado('confirmed')}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
              filtroEstado === 'confirmed'
                ? 'bg-sky-500 text-white shadow-sm'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/70'
            }`}
          >
            Confirmadas ({conteoConfirmadas})
          </button>
          <button
            type="button"
            onClick={() => setFiltroEstado('completed')}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
              filtroEstado === 'completed'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/70'
            }`}
          >
            Completadas
          </button>
          <button
            type="button"
            onClick={() => setFiltroEstado('cancelled')}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
              filtroEstado === 'cancelled'
                ? 'bg-slate-600 text-white shadow-sm'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/70'
            }`}
          >
            Canceladas
          </button>
        </div>
      )}

      {/* Estado vacío si no hay citas registradas */}
      {citas.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-100/90 p-12 text-center shadow-sm max-w-lg mx-auto">
          <div className={`h-16 w-16 rounded-3xl flex items-center justify-center mx-auto mb-4 border ${
            esAgendaMedica ? 'bg-teal-50 text-teal-600 border-teal-100/80' : 'bg-sky-50 text-sky-500 border-sky-100/80'
          }`}>
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" strokeWidth="2"></rect>
              <line x1="16" y1="2" x2="16" y2="6"></line>
              <line x1="8" y1="2" x2="8" y2="6"></line>
              <line x1="3" y1="10" x2="21" y2="10"></line>
            </svg>
          </div>
          <h3 className="text-xl font-bold text-slate-900 tracking-tight">
            {esAgendaMedica ? 'No tienes citas asignadas en tu agenda' : 'No tienes citas agendadas'}
          </h3>
          <p className="text-sm text-slate-500 mt-2 max-w-sm mx-auto">
            {esAgendaMedica
              ? 'Cuando la administración te asigne pacientes o consultas clínicas, aparecerán detalladas aquí.'
              : 'Da el primer paso hacia una salud oral impecable. Agenda tu turno con nuestros especialistas en segundos.'}
          </p>
          {!esAgendaMedica && (
            <button
              type="button"
              onClick={onIrAgendar}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-sky-500 px-6 py-3 text-xs font-bold text-white shadow-lg shadow-sky-100 hover:bg-sky-600 transition-all active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              Agendar Valoración Gratuita
            </button>
          )}
        </div>
      ) : citasFiltradas.length === 0 ? (
        /* Estado vacío del filtro seleccionado */
        <div className="bg-white rounded-2xl border border-slate-100 p-8 text-center text-slate-500 text-sm">
          No tienes citas en estado <strong className="text-slate-700 capitalize">{filtroEstado}</strong>.
        </div>
      ) : (
        /* Cuadrícula responsiva de citas */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {citasFiltradas.map(cita => (
            <TarjetaCita
              key={cita.id}
              cita={cita}
              onSolicitarCancelacion={c => setCitaACancelar(c)}
              onSolicitarReprogramacion={c => {
                setErrorReprogramacion(null);
                setCitaAReprogramar(c);
              }}
              onDescargarPdf={descargarComprobante}
              descargandoPdf={descargandoPdfId === cita.id}
              esAgendaMedica={esAgendaMedica}
              onGuardarNotas={guardarNotas}
              guardandoNotas={guardandoNotasId === cita.id}
              onGuardarSatisfaccion={calificarSatisfaccion}
              guardandoSatisfaccion={guardandoSatisfaccionId === cita.id}
              onActualizarEstado={actualizarEstadoCita}
              actualizandoEstado={completandoId === cita.id}
            />
          ))}
        </div>
      )}

      {/* Modal de confirmación de cancelación */}
      <ModalConfirmacion
        cita={citaACancelar}
        onCerrar={() => setCitaACancelar(null)}
        onConfirmar={confirmarCancelacion}
        procesando={cancelando}
      />

      {/* Modal de reprogramación de cita (Odontólogo) */}
      <ModalReprogramacion
        cita={citaAReprogramar}
        onCerrar={() => {
          setCitaAReprogramar(null);
          setErrorReprogramacion(null);
        }}
        onConfirmar={confirmarReprogramacion}
        procesando={reprogramando}
        errorModal={errorReprogramacion}
      />
    </div>
  );
}
