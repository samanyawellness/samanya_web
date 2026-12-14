import React, { useState } from 'react';
import { useAdmin } from '../../context/AdminContext';
import { Lock, User, Eye, EyeOff, ArrowRight, AlertCircle, Heart } from 'lucide-react';

// Acceso rápido para pruebas: solo aparece con `npm run dev`, nunca en la versión publicada.
// La contraseña se lee de .env.development.local, que no se sube a git.
const USUARIOS_PRUEBA = import.meta.env.DEV
  ? [
      { usuario: 'admin', rol: 'Administrador', detalle: 'Puede entrar' },
      { usuario: 'mrodriguez', rol: 'Cuidador', detalle: 'Acceso bloqueado' }
    ]
  : [];
const CLAVE_PRUEBA: string = import.meta.env.DEV ? import.meta.env.VITE_CLAVE_PRUEBA || '' : '';

export const LoginView: React.FC = () => {
  const { login } = useAdmin();

  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!usuario.trim()) {
      setErrorMessage('Por favor ingrese su usuario o correo electrónico.');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const result = await login(usuario.trim(), password);
      if (!result.success) {
        setErrorMessage(result.error || 'No se pudo iniciar sesión. Verifique sus credenciales.');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Error de conexión al intentar iniciar sesión.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--color-page-bg)] text-[var(--color-text-main)] flex flex-col justify-between p-4 sm:p-6">
      {/* Encabezado de marca alineado con la versión móvil */}
      <header className="max-w-md w-full mx-auto pt-4 sm:pt-6 pb-2 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[var(--color-special-bg)] border border-[var(--color-primary)]/20 flex items-center justify-center text-[var(--color-primary)]">
            <Heart className="w-6 h-6 fill-[var(--color-primary)]" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-[var(--color-text-main)] leading-tight">
              Samanya
            </h1>
            <p className="text-xs font-medium text-[var(--color-text-sec)]">
              Portal de Administración
            </p>
          </div>
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--color-success-bg)] text-[var(--color-success-text)] text-xs font-semibold">
          <span className="w-2 h-2 rounded-full bg-[var(--color-success-text)]" />
          <span>En línea</span>
        </div>
      </header>

      {/* Tarjeta central de acceso */}
      <main className="flex-1 flex items-center justify-center py-6">
        <div className="w-full max-w-md bg-[var(--color-card-bg)] rounded-2xl p-6 sm:p-8 border border-[var(--color-border)] shadow-xs">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-[var(--color-text-main)] tracking-tight">
              Iniciar sesión
            </h2>
            <p className="text-sm text-[var(--color-text-sec)] mt-1">
              Gestiona sedes, residentes y novedades del centro.
            </p>
          </div>

          {errorMessage && (
            <div className="mb-5 p-3.5 rounded-xl bg-[var(--color-alert-bg)] border border-[var(--color-alert-text)]/30 text-[var(--color-alert-text)] text-xs font-medium flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="flex-1">
                <span className="font-bold block">Acceso no autorizado</span>
                <span>{errorMessage}</span>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-[var(--color-text-main)] mb-1.5">
                Usuario o correo
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[var(--color-text-sec)]">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  value={usuario}
                  onChange={(e) => setUsuario(e.target.value)}
                  placeholder="nombre.apellido"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[var(--color-surface-muted)] border border-[var(--color-border)] text-sm text-[var(--color-text-main)] placeholder:text-[var(--color-text-placeholder)] focus:outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)] transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-[var(--color-text-main)] mb-1.5">
                Contraseña
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[var(--color-text-sec)]">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-11 py-2.5 rounded-xl bg-[var(--color-surface-muted)] border border-[var(--color-border)] text-sm text-[var(--color-text-main)] placeholder:text-[var(--color-text-placeholder)] focus:outline-none focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)] transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[var(--color-text-sec)] hover:text-[var(--color-text-main)] cursor-pointer"
                  aria-label="Mostrar u ocultar contraseña"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full min-h-[44px] py-3 px-4 rounded-xl bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary-dark)] text-white font-bold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <span>{isLoading ? 'Ingresando...' : 'Ingresar'}</span>
              {!isLoading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          {import.meta.env.DEV && (
            <div role="group" aria-labelledby="usuarios-prueba" className="mt-6">
              <h3 id="usuarios-prueba" className="text-sm font-bold text-[var(--color-text-main)] mb-2">
                Usuarios de prueba
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {USUARIOS_PRUEBA.map((u) => (
                  <button
                    key={u.usuario}
                    type="button"
                    aria-pressed={usuario === u.usuario}
                    onClick={() => {
                      setUsuario(u.usuario);
                      setPassword(CLAVE_PRUEBA);
                      setErrorMessage(null);
                    }}
                    className={`min-h-[44px] px-3 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                      usuario === u.usuario
                        ? 'bg-[var(--color-special-bg)]'
                        : 'bg-[var(--color-surface-muted)] hover:bg-[var(--color-surface-hover)]'
                    }`}
                  >
                    <span className="block text-sm font-bold text-[var(--color-text-main)]">{u.rol}</span>
                    <span className="block text-xs text-[var(--color-text-sec)]">{u.detalle}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      <footer className="text-center text-xs text-[var(--color-text-sec)] py-2">
        Samanya · Gestión Asistencial y Residencial
      </footer>
    </div>
  );
};
