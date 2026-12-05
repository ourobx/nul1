import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Kullanım Koşulları",
  description: "NUL1 topluluk kullanım koşulları.",
};

export default function TermsPage() {
  return (
    <main className="legal-page">
      <nav><Link href="/">NUL1</Link><Link href="/privacy">Gizlilik</Link></nav>
      <article>
        <span>KULLANIM // NUL1</span>
        <h1>Geçici tuval, kalıcı sorumluluk bilinci.</h1>
        <p>NUL1 üzerinde hakaret, tehdit, özel veri, spam, dolandırıcılık veya yasadışı içerik paylaşılmaz.</p>
        <p>Bırakılan içerikler moderasyon kontrollerinden geçebilir. Gece yarısı bireysel kayıtlar silinir; kolektif eserler arşivde kalabilir.</p>
        <p>Bu deneyim kişisel danışmanlık, temsil veya sosyal kimlik üretmek için tasarlanmamıştır.</p>
      </article>
    </main>
  );
}
