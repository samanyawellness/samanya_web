import React from 'react';

type Props = { children: React.ReactNode };
type State = { hayError: boolean };

/** Evita que un fallo en una pantalla deje toda la aplicación en blanco. */
export class ErrorBoundary extends React.Component<Props, State> {
  state: State = { hayError: false };

  static getDerivedStateFromError(): State {
    return { hayError: true };
  }

  componentDidCatch(error: unknown) {
    console.error('[ErrorBoundary] Error no controlado:', error);
  }

  render() {
    if (!this.state.hayError) return this.props.children;

    return (
      <main
        role="alert"
        className="min-h-screen flex flex-col items-center justify-center gap-4 p-6 text-center bg-[var(--color-page-bg)] text-[var(--color-text-main)]"
      >
        <h1 className="font-serif text-2xl font-bold">No pudimos mostrar esta pantalla</h1>
        <p className="text-base text-[var(--color-text-sec)]">
          Recargue la página para continuar. Lo que no había guardado se perderá.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="min-h-[44px] px-5 py-2.5 rounded-xl text-base font-semibold text-white bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary)] transition-colors cursor-pointer"
        >
          Recargar página
        </button>
      </main>
    );
  }
}
