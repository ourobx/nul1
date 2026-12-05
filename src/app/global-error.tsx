"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="tr">
      <body>
        <main className="status-page">
          <span>UYGULAMA DURDU</span>
          <h1>Kolektif tuval yeniden yükleniyor.</h1>
          <button type="button" onClick={reset}>Tekrar dene</button>
        </main>
      </body>
    </html>
  );
}
