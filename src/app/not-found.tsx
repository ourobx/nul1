import Link from "next/link";

export default function NotFound() {
  return (
    <main className="status-page">
      <span>404 // İZ BULUNAMADI</span>
      <h1>Bu yol gece yarısı silindi.</h1>
      <Link href="/">Tuvale dön</Link>
    </main>
  );
}
