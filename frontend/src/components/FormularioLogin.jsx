// FormularioLogin.jsx - Estilo Médico con Alto Contraste y Cero Emojis

export function FormularioLogin({
  modo,
  email,
  password,
  nombre,
  cedula,
  fechaNacimiento,
  resetToken = '',
  nuevaPassword = '',
  confirmarPassword = '',
  error,
  mensajeExito,
  alCambiarEmail,
  alCambiarPassword,
  alCambiarNombre,
  alCambiarCedula,
  alCambiarFechaNacimiento,
  alCambiarResetToken,
  alCambiarNuevaPassword,
  alCambiarConfirmarPassword,
  alEnviar,
  alCambiarModo,
  alCerrar,
}) {
  const titulos = {
    login: 'Acceso al Sistema',
    register: 'Registro de Paciente',
    forgot: 'Recuperar Contraseña',
    reset: 'Restablecer Contraseña',
  };

  const subtitulos = {
    login: 'Ingresa tus credenciales para gestionar turnos y tratamientos',
    register: 'Diligencia tus datos para crear tu historia y agendar',
    forgot: 'Ingresa tu correo registrado para generar un token de recuperación',
    reset: 'Ingresa el token de recuperación y define tu nueva contraseña',
  };

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      
      {/* Contenedor del Modal con microbordes definidos */}
      <div className="relative w-full max-w-[440px] bg-white p-7 sm:p-9 rounded-2xl border border-slate-200/90 shadow-2xl animate-in zoom-in-95 duration-200">
        
        {/* Botón Cerrar */}
        <button 
          onClick={alCerrar}
          className="absolute top-6 right-6 h-8 w-8 flex items-center justify-center rounded-xl bg-slate-100 text-slate-400 hover:text-red-600 hover:bg-red-50 transition-all cursor-pointer border border-slate-200"
          title="Cerrar ventana"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>

        <header className="mb-6 text-center">
          <div className="mx-auto mb-3 h-12 w-12 bg-sky-50 text-sky-600 rounded-xl flex items-center justify-center border border-sky-100">
            {modo === 'forgot' || modo === 'reset' ? (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
              </svg>
            ) : (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
              </svg>
            )}
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            {titulos[modo] || 'Acceso al Sistema'}
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            {subtitulos[modo] || 'Gestión clínica y turnos'}
          </p>
        </header>

        {error && (
          <div className="mb-5 rounded-xl bg-red-50 p-3.5 text-center text-xs font-semibold text-red-600 border border-red-200 flex items-center gap-2 justify-center">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
            <span>{error}</span>
          </div>
        )}

        {mensajeExito && (
          <div className="mb-5 rounded-xl bg-emerald-50 p-3.5 text-center text-xs font-semibold text-emerald-700 border border-emerald-200 flex items-center gap-2 justify-center">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
              <polyline points="22 4 12 14.01 9 11.01"></polyline>
            </svg>
            <span>{mensajeExito}</span>
          </div>
        )}

        {modo === 'login' && (
          <div className="mb-5 bg-slate-50/90 p-3 rounded-xl border border-slate-200/90">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2 text-center">
              Acceso Rápido de Prueba (Demo)
            </span>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  alCambiarEmail({ target: { value: 'admin@dentalblanc.com' } });
                  alCambiarPassword({ target: { value: 'admin123' } });
                }}
                className="py-2 px-1 bg-white hover:bg-sky-50 hover:text-sky-700 hover:border-sky-300 rounded-lg text-[11px] font-bold text-slate-700 border border-slate-200 shadow-xs transition-all text-center cursor-pointer flex items-center justify-center gap-1"
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                Admin
              </button>
              <button
                type="button"
                onClick={() => {
                  alCambiarEmail({ target: { value: 'dr.santiago@dentalblanc.com' } });
                  alCambiarPassword({ target: { value: 'dental123' } });
                }}
                className="py-2 px-1 bg-white hover:bg-cyan-50 hover:text-cyan-700 hover:border-cyan-300 rounded-lg text-[11px] font-bold text-slate-700 border border-slate-200 shadow-xs transition-all text-center cursor-pointer flex items-center justify-center gap-1"
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="7" r="4"/><path d="M6 21v-2a6 6 0 0 1 12 0v2"/></svg>
                Doctor
              </button>
              <button
                type="button"
                onClick={() => {
                  alCambiarEmail({ target: { value: 'paciente@dentalblanc.com' } });
                  alCambiarPassword({ target: { value: 'paciente123' } });
                }}
                className="py-2 px-1 bg-white hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-300 rounded-lg text-[11px] font-bold text-slate-700 border border-slate-200 shadow-xs transition-all text-center cursor-pointer flex items-center justify-center gap-1"
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
                Paciente
              </button>
            </div>
          </div>
        )}

        <form onSubmit={alEnviar} className="space-y-3.5">
          {modo === 'register' && (
            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Nombre Completo
                </label>
                <input
                  type="text"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs font-medium text-slate-800 focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-100 transition-all"
                  value={nombre}
                  onChange={(e) => {
                    const soloLetras = e.target.value.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s'-]/g, '');
                    alCambiarNombre({ target: { value: soloLetras } });
                  }}
                  placeholder="Solo letras (ej: Carlos Andrés Gómez)"
                  minLength={3}
                  maxLength={70}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Cédula / ID
                  </label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    minLength={6}
                    maxLength={15}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs font-medium text-slate-800 focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-100 transition-all"
                    value={cedula}
                    onChange={(e) => {
                      const soloDigitos = e.target.value.replace(/\D/g, '');
                      alCambiarCedula({ target: { value: soloDigitos } });
                    }}
                    placeholder="Solo números (ej: 1018234567)"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    F. Nacimiento
                  </label>
                  <input
                    type="date"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs font-medium text-slate-800 focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-100 transition-all"
                    value={fechaNacimiento}
                    onChange={alCambiarFechaNacimiento}
                    required
                  />
                </div>
              </div>
            </div>
          )}

          {(modo === 'login' || modo === 'register' || modo === 'forgot') && (
            <div className="space-y-1">
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Correo Electrónico
              </label>
              <input
                type="email"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs font-medium text-slate-800 focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-100 transition-all"
                value={email}
                onChange={alCambiarEmail}
                placeholder="correo@ejemplo.com"
                required
              />
            </div>
          )}

          {(modo === 'login' || modo === 'register') && (
            <div className="space-y-1">
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Contraseña
              </label>
              <input
                type="password"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs font-medium text-slate-800 focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-100 transition-all"
                value={password}
                onChange={alCambiarPassword}
                placeholder="••••••••"
                required
              />
              {modo === 'login' && (
                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={() => alCambiarModo('forgot')}
                    className="text-[11px] font-semibold text-sky-600 hover:text-sky-700 transition-colors cursor-pointer"
                  >
                    ¿Olvidaste tu contraseña?
                  </button>
                </div>
              )}
            </div>
          )}

          {modo === 'reset' && (
            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Token o Código de Recuperación
                </label>
                <textarea
                  rows={2}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-mono font-medium text-slate-800 focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-100 transition-all resize-none"
                  value={resetToken}
                  onChange={alCambiarResetToken}
                  placeholder="Pega el token generado aquí..."
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Nueva Contraseña
                </label>
                <input
                  type="password"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs font-medium text-slate-800 focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-100 transition-all"
                  value={nuevaPassword}
                  onChange={alCambiarNuevaPassword}
                  placeholder="Mínimo 6 caracteres"
                  minLength={6}
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Confirmar Nueva Contraseña
                </label>
                <input
                  type="password"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs font-medium text-slate-800 focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-100 transition-all"
                  value={confirmarPassword}
                  onChange={alCambiarConfirmarPassword}
                  placeholder="Repite la nueva contraseña"
                  minLength={6}
                  required
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            className="mt-3 w-full bg-sky-600 py-3 rounded-xl text-xs font-extrabold uppercase tracking-wider text-white shadow-xs hover:bg-sky-700 transition-all hover:shadow-sm active:scale-[0.99] cursor-pointer"
          >
            {modo === 'login' && 'Iniciar Sesión'}
            {modo === 'register' && 'Completar Registro'}
            {modo === 'forgot' && 'Solicitar Código de Recuperación'}
            {modo === 'reset' && 'Restablecer Contraseña'}
          </button>
        </form>

        <footer className="mt-6 text-center">
          {modo === 'login' && (
            <button 
              type="button"
              className="text-xs font-bold text-slate-500 hover:text-sky-600 transition-colors cursor-pointer"
              onClick={() => alCambiarModo('register')}
            >
              ¿Aún no tienes cuenta? Regístrate aquí
            </button>
          )}

          {modo === 'register' && (
            <button 
              type="button"
              className="text-xs font-bold text-slate-500 hover:text-sky-600 transition-colors cursor-pointer"
              onClick={() => alCambiarModo('login')}
            >
              ¿Ya tienes cuenta activa? Inicia sesión
            </button>
          )}

          {modo === 'forgot' && (
            <div className="space-y-2">
              <button 
                type="button"
                className="block w-full text-xs font-semibold text-slate-500 hover:text-sky-600 transition-colors cursor-pointer"
                onClick={() => alCambiarModo('reset')}
              >
                ¿Ya cuentas con un código de recuperación? Restablecer aquí
              </button>
              <button 
                type="button"
                className="block w-full text-xs font-bold text-slate-700 hover:text-sky-600 transition-colors cursor-pointer"
                onClick={() => alCambiarModo('login')}
              >
                Volver a Iniciar Sesión
              </button>
            </div>
          )}

          {modo === 'reset' && (
            <div className="space-y-2">
              <button 
                type="button"
                className="block w-full text-xs font-semibold text-slate-500 hover:text-sky-600 transition-colors cursor-pointer"
                onClick={() => alCambiarModo('forgot')}
              >
                ¿No tienes un token? Solicítalo aquí
              </button>
              <button 
                type="button"
                className="block w-full text-xs font-bold text-slate-700 hover:text-sky-600 transition-colors cursor-pointer"
                onClick={() => alCambiarModo('login')}
              >
                Volver a Iniciar Sesión
              </button>
            </div>
          )}
        </footer>
      </div>
    </div>
  );
}
