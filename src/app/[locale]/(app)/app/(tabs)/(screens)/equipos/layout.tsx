// Los equipos son parte de los torneos: mismo acento naranja (clase "torneos" en globals.css).
export default function Layout({ children }: { children: React.ReactNode }) {
  return <div className="torneos contents">{children}</div>;
}
