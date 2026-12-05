"use client";

import { useEffect, useState } from "react";

type Artifact = {
  artifact_date: string;
  human_one_sentence: string;
  human_dominant_freq: string;
  machine_one_sentence: string;
  participant_count: number;
  human_artwork_svg: string | null;
  machine_artwork_svg: string | null;
};

export default function ArchivePage() {
  const [artifacts, setArtifacts] = useState<Artifact[]>([]);
  useEffect(() => {
    fetch("/api/archive")
      .then((response) => response.json())
      .then((data: unknown) => {
        const payload = data as { artifacts?: Artifact[] };
        setArtifacts(payload.artifacts ?? []);
      })
      .catch(() => setArtifacts([]));
  }, []);

  function shareOnX(artifact: Artifact) {
    const text = `Human's One: ${artifact.human_one_sentence}\n\nMachine's One: ${artifact.machine_one_sentence}\n\nnul1.live/archive`;
    window.open(`https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent("https://nul1.live/archive")}`, "_blank", "noopener,noreferrer");
  }

  return (
    <main className="archive-page">
      <a className="archive-back" href="/">← NUL1</a>
      <header>
        <p>THE LEDGER OF ONES // DAILY ARTIFACTS</p>
        <h1>The two lives that remain.</h1>
      </header>
      <section className="archive-empty">
        {artifacts.length === 0 ? (
          <>
            <div className="artifact-orb human-orb" />
            <div className="artifact-orb ai-orb" />
            <p>İlk gece yarısı sentezi henüz oluşmadı.</p>
            <span>00:00 UTC</span>
          </>
        ) : (
          <div className="archive-grid">
            {artifacts.map((artifact) => (
              <article key={artifact.artifact_date} className="archive-artifact">
                <time>{artifact.artifact_date}</time>
                <strong>{artifact.participant_count} iz</strong>
                <button className="archive-share" type="button" onClick={() => shareOnX(artifact)}>
                  Share on X
                </button>
                <div className="archive-artwork-grid">
                  <section>
                    <div
                      className="archive-artwork"
                      dangerouslySetInnerHTML={{ __html: artifact.human_artwork_svg || "" }}
                    />
                    <span>İnsanlığın 1'i // {artifact.human_dominant_freq}</span>
                    <p>{artifact.human_one_sentence}</p>
                  </section>
                  <section>
                    <div
                      className="archive-artwork"
                      dangerouslySetInnerHTML={{ __html: artifact.machine_artwork_svg || "" }}
                    />
                    <span>Makinelerin 1'i</span>
                    <p>{artifact.machine_one_sentence}</p>
                  </section>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
