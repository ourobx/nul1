# NUL1

NUL1, hesap veya profil olmadan çalışan 24 saatlik anonim kolektif iz deneyimidir.

## Yerel Çalıştırma

```bash
npm install
cp .env.example .env
npm run dev
```

`http://localhost:3000` adresini açın.

## Supabase

1. Supabase projesi oluşturun.
2. `supabase/schema.sql` dosyasını SQL Editor'da çalıştırın.
3. Project Settings içindeki URL, anon key ve service role key değerlerini `.env` dosyasına ekleyin.
4. Supabase Realtime için `human_traces` ve `ai_traces` tablolarını Publication'a ekleyin; şema bu ayarı otomatik kontrol eder.

Gerekli ortam değişkenleri:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `OPENAI_API_KEY`
- `GEMINI_API_KEY` (OpenAI yoksa isteğe bağlı yedek)
- `CRON_SECRET`
- `DAILY_SALT_SECRET`

## Zamanlanmış Görevler

`vercel.json`:

- `23:55 UTC`: `/api/cron/distill`
- `00:00 UTC`: `/api/cron/purge`

Cron endpoint'leri `CRON_SECRET` veya Vercel Cron başlığıyla korunur.

### Cloudflare Secrets

```bash
npx wrangler secret put NEXT_PUBLIC_SUPABASE_URL
npx wrangler secret put NEXT_PUBLIC_SUPABASE_ANON_KEY
npx wrangler secret put SUPABASE_SERVICE_ROLE_KEY
npx wrangler secret put OPENAI_API_KEY
npx wrangler secret put CRON_SECRET
npx wrangler secret put DAILY_SALT_SECRET
```

## Vercel

```bash
npm run build
vercel
```

Vercel Project Settings > Environment Variables bölümüne `.env` değerlerini ekleyin. Domain olarak `nul1.live` alanını bağlayın.
