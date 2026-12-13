// Torneos se distingue del resto de la aplicación por su acento naranja (clase "torneos" en globals.css).
export default function Layout({ children }: { children: React.ReactNode }) {
  return <div className="torneos contents">{children}</div>;
}
