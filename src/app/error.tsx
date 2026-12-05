"use client";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="status-page">
      <span>AKIŞ DURDU</span>
      <h1>Tuvalle bağlantı kesildi.</h1>
      <button type="button" onClick={reset}>Tekrar bağlan</button>
    </main>
  );
}
