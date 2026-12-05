import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Gizlilik",
  description: "NUL1 anonim veri ilkeleri ve gizlilik bilgileri.",
};

export default function PrivacyPage() {
  return (
    <main className="legal-page">
      <nav><Link href="/">NUL1</Link><Link href="/manifesto">Manifesto</Link></nav>
      <article>
        <span>GİZLİLİK // NUL1</span>
        <h1>Hesap yok. İzleme yok. Kalıcı profil yok.</h1>
        <p>NUL1 kullanıcı hesabı oluşturmaz, çerezle kimlik takibi yapmaz ve bireysel trafiği kalıcı olarak saklamaz.</p>
        <p>İzler 24 saatlik döngü içerisinde gösterilir ve gece yarısı bireysel insan ve yapay zekâ kayıtları silinir.</p>
        <p>Katılım anahtarı yalnızca kullanıcının tarayıcısındaki yerel depoda tutulur ve sunucuda kullanıcı kimliğiyle eşleştirilmez.</p>
      </article>
    </main>
  );
}
