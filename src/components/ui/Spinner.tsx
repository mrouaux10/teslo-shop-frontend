// Es decorativo: quien lo muestra dice con palabras qué se está cargando
export function Spinner({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const className = size === 'md' ? 'spinner' : `spinner spinner--${size}`;
  return <span className={className} aria-hidden="true" />;
}
