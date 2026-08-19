# Testing TANDUR API via Postman

Panduan ini isinya dua bagian: **(1)** skema request/response tiap endpoint biar gampang dicontek pas bikin request di Postman, dan **(2)** tutorial step-by-step dari nol — bikin environment, dapetin token, sampai coba alur inti (onboarding → plant → scan → discussion → community → learning).

Ditulis berdasarkan kode aktual di `src/modules/**/*.controller.ts` dan `*.dto.ts` per 16 Agustus 2026, bukan cuma dari `API_DOCS_NEW.md` — jadi kalau ada bedanya dikit sama dokumen itu, ikutin yang di sini karena ini yang jalan di server.

---

## 0. Hal-hal wajib tau sebelum mulai

| | |
|---|---|
| **Base URL (lokal)** | `http://localhost:3000` (port dari `.env` → `PORT`, default `3000`) |
| **Prefix** | Semua route diawali `/api` (dari `.env` → `API_PREFIX`, default `api`) |
| **Swagger UI** | `http://localhost:3000/api/docs` — jalan otomatis kalau `NODE_ENV` bukan `production`. Berguna buat cross-check kalau ragu. |
| **Format body** | JSON, `camelCase` |
| **Auth header** | `Authorization: Bearer <accessToken>` — semua endpoint butuh ini **kecuali** yang ditandai `Public` di tabel bawah |
| **Header wajib tambahan** | `Idempotency-Key: <uuid v4>` — **wajib di SEMUA POST/PATCH/PUT/DELETE**, publik maupun yang butuh auth. Lupa pasang ini = 400, paling sering bikin request Postman gagal padahal body-nya udah bener. |
| **Amplop respons sukses** | `{ "msg": "...", "data": ... }` |
| **Amplop respons error** | `{ "msg": "..." }` untuk error umum, atau `{ "msg": { "field": ["pesan error"] } }` untuk error validasi per-field |

### Kenapa Idempotency-Key wajib?

Server nyimpen key itu 24 jam. Kalau kamu kirim ulang request yang sama dengan key yang sama, dia **replay** response yang lama alih-alih ngejalanin ulang handler-nya (mencegah misal submit ganda karena retry jaringan). Konsekuensinya buat testing di Postman: **kalau mau ngetes ulang endpoint yang sama dengan payload beda, key-nya juga harus beda**, atau kamu bakal dapet response basi. Solusinya ada di bagian 1.3 (auto-generate key per request).

Format harus UUID v4 valid, contoh: `11111111-1111-4111-8111-111111111111`. String sembarangan akan ditolak 400.

---

## 1. Setup Postman

### 1.1 Bikin Environment

Bikin environment baru namanya `TANDUR Local`, isi variable berikut (biarin kosong dulu kalau belum ada nilainya):

| Variable | Initial value | Keterangan |
|---|---|---|
| `baseUrl` | `http://localhost:3000/api` | sudah termasuk prefix, semua request tinggal `{{baseUrl}}/...` |
| `accessToken` | *(kosong)* | diisi otomatis setelah signup/signin |
| `refreshToken` | *(kosong)* | diisi otomatis setelah signup/signin |
| `userId` | *(kosong)* | diisi otomatis, dipakai di beberapa contoh |
| `plantId` | *(kosong)* | diisi manual setelah create plant |
| `scanId` | *(kosong)* | diisi manual setelah save scan |
| `questionId` | *(kosong)* | diisi manual setelah create question |

### 1.2 Bikin Collection + Authorization di level Collection

Bikin collection `TANDUR API`, buka tab **Authorization**, pilih type **Bearer Token**, isi token-nya dengan `{{accessToken}}`. Dengan begini semua request di dalam collection otomatis kebawa header `Authorization` tanpa perlu diisi satu-satu — tinggal override ke **No Auth** buat request yang `Public` (signup, signin, dst).

### 1.3 Auto-generate Idempotency-Key (Pre-request Script)

Daripada generate UUID manual tiap kali ngetes, pasang script ini di collection level: klik collection → tab **Scripts** → **Pre-request**:

```javascript
// Auto-generate Idempotency-Key kalau request-nya mutating (POST/PATCH/PUT/DELETE)
const mutating = ['POST', 'PATCH', 'PUT', 'DELETE'];
if (mutating.includes(pm.request.method)) {
    pm.request.headers.upsert({
        key: 'Idempotency-Key',
        value: pm.variables.replaceIn('{{$guid}}')
    });
}
```

`{{$guid}}` itu variable dinamis bawaan Postman, hasilnya UUID v4 valid dan **beda tiap kali request ditembak** — jadi kamu nggak akan ketiban masalah replay dari section 0. Kalau justru **mau** sengaja ngetes idempotency (kirim key yang sama dua kali harus dapet response identik), matiin dulu script ini atau set header `Idempotency-Key` manual di tab Headers request-nya (header manual di request meng-override hasil `upsert` dari pre-request script collection).

### 1.4 Auto-save token setelah Sign Up / Sign In (Post-response Script / Tests)

Di request **Sign Up** dan **Sign In** (bikin di section 2), buka tab **Scripts → Post-response**, isi:

```javascript
const res = pm.response.json();
if (res.data) {
    if (res.data.accessToken) pm.collectionVariables.set('accessToken', res.data.accessToken);
    if (res.data.refreshToken) pm.collectionVariables.set('refreshToken', res.data.refreshToken);
    if (res.data.userId) pm.collectionVariables.set('userId', res.data.userId);
}
```

Setelah ini jalan sekali, semua request lain di collection otomatis kebawa `Authorization: Bearer {{accessToken}}` yang valid.

---

## 2. Tutorial step-by-step (alur inti)

Urutan ini sengaja dibikin biar tiap langkah menghasilkan ID yang dipakai langkah berikutnya.

### Langkah 1 — Cek server hidup

```
GET {{baseUrl}}/health
Auth: tidak perlu
```
Respons `200`:
```json
{ "status": "ok", "database": "up", "timestamp": "2026-08-16T04:00:00.000Z" }
```
Kalau `database: "down"`, cek `DATABASE_URL` di `.env` dan pastikan Postgres/Supabase-nya nyala sebelum lanjut.

### Langkah 2 — Sign Up

```
POST {{baseUrl}}/auth/signup
Auth: tidak perlu (Public)
Headers: Idempotency-Key (otomatis dari script)
Body (JSON):
{
  "fullName": "Reza Pratama",
  "email": "reza@mail.com",
  "password": "RahasiaKuat123"
}
```
Respons `201`:
```json
{
  "msg": "Akun dibuat",
  "data": { "userId": "uuid", "accessToken": "eyJ...", "refreshToken": "eyJ...", "expiresIn": 900 }
}
```
Pasang post-response script dari 1.4 di sini → `accessToken`/`refreshToken`/`userId` otomatis tersimpan.

> Kalau email sudah pernah dipakai, kamu bakal dapet `400` dengan `msg` field-error semacam `{ "email": ["..."] }`.

### Langkah 3 — Sign In (kalau sudah punya akun / mau tes ulang)

```
POST {{baseUrl}}/auth/signin
Auth: tidak perlu (Public)
Body:
{
  "email": "reza@mail.com",
  "password": "RahasiaKuat123"
}
```
Respons `200`, shape sama seperti signup ditambah `isNewUser`. Pasang post-response script yang sama.

### Langkah 4 — Cek profil sendiri (tes token-nya kepakai)

```
GET {{baseUrl}}/users/me
Auth: Bearer {{accessToken}}
```
Kalau ini balik `200` dengan data profil kamu, berarti setup token udah bener. Kalau `401 { "msg": "Token tidak valid." }`, cek lagi apakah `accessToken` collection variable ke-set.

### Langkah 5 — Onboarding

```
GET {{baseUrl}}/onboarding          → Public, konten onboarding
POST {{baseUrl}}/onboarding/complete
Body:
{
  "commodities": ["CABAI"],
  "hasFarmed": false,
  "district": "Grobogan",
  "province": "Jawa Tengah"
}
```

### Langkah 6 — Bikin Plant (kebun)

```
POST {{baseUrl}}/plants
Body:
{
  "commodity": "CABAI",
  "nickname": "Cabai Depan Rumah",
  "unitCount": 30,
  "unitType": "POLYBAG",
  "plantedAt": "2026-06-30",
  "variety": "Rawit Setan"
}
```
Simpan `data.id` dari respons ke variable `plantId` (manual set di tab Environment, atau tambahkan post-response script serupa langkah 4 kalau mau otomatis).

### Langkah 7 — Minta signed URL upload foto scan, lalu simpan Scan

Alur foto: klien minta signed URL → upload file langsung ke storage (di luar Postman, biasanya lewat app) → baru simpan hasil klasifikasi ke `/scans`. Buat testing API-nya doang, kamu bisa skip upload beneran dan langsung isi `imageUrl` dengan URL contoh:

```
POST {{baseUrl}}/uploads/signed-url
Body:
{
  "purpose": "SCAN",
  "contentType": "image/webp",
  "sizeBytes": 186420
}
```

```
POST {{baseUrl}}/scans
Body:
{
  "plantId": "{{plantId}}",
  "imageUrl": "https://cdn.tandur.id/scan/abc.webp",
  "modelVersion": "1.3.0",
  "inferenceMs": 840,
  "predictions": [
    { "label": "VIRUS_KUNING_KERITING", "confidence": 0.72 }
  ],
  "capturedAt": "2026-08-11T06:12:00Z"
}
```
Simpan `data.id` ke `scanId`.

### Langkah 8 — Mulai diskusi dari hasil scan

```
POST {{baseUrl}}/discussions
Body: { "scanId": "{{scanId}}" }
```
Lanjut kirim pesan (endpoint ini **streaming/SSE**, lihat catatan di tabel section 3.6):
```
POST {{baseUrl}}/discussions/{{discussionId}}/messages
Body: { "content": "Ini bahaya nggak?" }
```

### Langkah 9 — Community: bikin pertanyaan, balas, vote

```
POST {{baseUrl}}/community/questions
Body:
{
  "title": "Daun cabai keriting tapi tidak ada kutunya, kenapa?",
  "body": "Cabai saya HST 30, daun mudanya keriting ke atas.",
  "commodity": "CABAI",
  "tags": ["hama", "daun"]
}
```
Simpan `data.id` ke `questionId`, lalu:
```
POST {{baseUrl}}/community/questions/{{questionId}}/vote
Body: { "value": 1 }

POST {{baseUrl}}/community/questions/{{questionId}}/replies
Body: { "body": "Coba cek pucuknya pakai kaca pembesar, trips ukurannya sangat kecil." }
```

### Langkah 10 — Learning & Gamification (read-only cepat buat dicoba)

```
GET {{baseUrl}}/learning/map?commodity=CABAI
GET {{baseUrl}}/gamification/stats
```

Sampai sini alur intinya udah kecover. Lanjut ke section 3 buat referensi lengkap semua endpoint kalau mau eksplor modul lain (notifications, admin, dll).

---

## 3. Referensi skema lengkap per modul

Semua path di bawah **belum** termasuk prefix `/api` — tinggal tempel ke `{{baseUrl}}/<path>`. Kolom **Auth**: `Public` = tanpa token, `User` = butuh Bearer token biasa, `Admin` = butuh Bearer token milik user ber-role `ADMIN`. Semua method selain `GET` otomatis butuh header `Idempotency-Key` (tidak diulang tiap baris).

### 3.1 Auth (`/auth`) — rate limit 10 req/menit/IP di semua endpoint modul ini

| Method | Path | Auth | Body |
|---|---|---|---|
| POST | `/auth/signup` | Public | `{ fullName (min 2), email, password (min 8) }` |
| POST | `/auth/signin` | Public | `{ email, password }` |
| POST | `/auth/google` | Public | `{ idToken }` (token dari Google Sign-In) |
| POST | `/auth/refresh` | Public | `{ refreshToken }` → balikin `accessToken` baru |
| POST | `/auth/forgot-password` | Public | `{ email }` |
| POST | `/auth/reset-password` | Public | `{ token, newPassword (min 8), confirmPassword }` (harus sama dengan `newPassword`) |
| POST | `/auth/logout` | User | `{ refreshToken }` — revoke token itu |

### 3.2 Users (`/users/me`)

| Method | Path | Auth | Body / Notes |
|---|---|---|---|
| GET | `/users/me` | User | — |
| PATCH | `/users/me` | User | `{ fullName?, district?, province?, commodities?: Commodity[] }` — semua optional |
| POST | `/users/me/avatar` | User | `multipart/form-data`, field `file` (binary). **Jangan pakai raw JSON** — di Postman pilih Body → `form-data` → key `file` type File. |
| POST | `/users/me/devices` | User | `{ fcmToken (min 10), platform: "ANDROID"\|"IOS" }` |
| DELETE | `/users/me` | User | `{ password }` — hapus akun, HTTP 200 (bukan 204) |

### 3.3 Onboarding (`/onboarding`)

| Method | Path | Auth | Body |
|---|---|---|---|
| GET | `/onboarding` | Public | — |
| POST | `/onboarding/complete` | User | `{ commodities: Commodity[] (min 1), hasFarmed: boolean, district?, province? }` |

### 3.4 Plants (`/plants`)

| Method | Path | Auth | Body |
|---|---|---|---|
| POST | `/plants` | User | `{ commodity, nickname, unitCount (int ≥1), unitType, plantedAt (ISO date), variety? }` |
| GET | `/plants?status=` | User | Query `status` opsional: `ACTIVE`\|`HARVESTED`\|`ENDED` |
| GET | `/plants/:id` | User | — |
| PATCH | `/plants/:id` | User | `{ nickname?, unitCount? }` |
| POST | `/plants/:id/end` | User | `{ status: PlantStatus, endedAt (ISO date), note? }` |
| DELETE | `/plants/:id` | User | — |

`Commodity` = `CABAI` \| `TERONG` \| `PADI`. `UnitType` = `POLYBAG` \| `METER_PERSEGI` \| `HEKTAR`. `PlantStatus` = `ACTIVE` \| `HARVESTED` \| `ENDED`.

### 3.5 Vision & Scans

| Method | Path | Auth | Body |
|---|---|---|---|
| GET | `/vision/model?commodity=CABAI` | User* | Manifest model (`version`, `fileUrl`, `labels`, `confidenceThreshold`, dst). *Tidak ditandai `@Public()` di kode meski sifatnya statis — kirim tetap dengan Bearer token. |
| POST | `/uploads/signed-url` | User | `{ purpose: "SCAN"\|"AVATAR"\|"COMMUNITY", contentType, sizeBytes (≤5MB) }` — rate limit 30/jam/user |
| POST | `/vision/classify` | User | `{ commodity, imageUrl }` → `202 Accepted`, fallback klasifikasi server-side |
| POST | `/scans` | User | `{ plantId, imageUrl, modelVersion?, inferenceMs?, predictions: [{ label, confidence (0-1) }] (min 1), capturedAt (ISO datetime) }` |
| GET | `/scans/:id` | User | — |
| POST | `/scans/:id/flag` | User | `{ reason: "WRONG_LABEL"\|"NOT_A_LEAF"\|"OTHER", userGuess?, note? }` |
| DELETE | `/scans/:id` | User | — |
| GET | `/plants/:id/scans?limit=&cursor=` | User | Timeline scan per plant, cursor pagination |

### 3.6 Discussions (`/discussions`)

| Method | Path | Auth | Body |
|---|---|---|---|
| POST | `/discussions` | User | `{ scanId }` — mulai diskusi dari hasil scan |
| GET | `/discussions/quota` | User | Sisa kuota diskusi harian |
| GET | `/discussions/:id` | User | — |
| POST | `/discussions/:id/messages` | User | `{ content }` — **respons streaming (SSE), bukan JSON envelope biasa.** Di Postman, kirim seperti biasa lalu lihat tab **Response → Preview**; body-nya berupa chunk teks. Postman tidak me-render SSE live seperti browser, tapi kontennya tetap kebaca setelah selesai. |
| POST | `/discussions/messages/:id/rate` | User | `{ helpful: boolean }` |

### 3.7 Community (`/community`)

| Method | Path | Auth | Body / Query |
|---|---|---|---|
| GET | `/community/questions` | User | Query: `commodity?`, `sort? = NEWEST\|TOP\|ACTIVE\|UNANSWERED`, `district?`, `tag?`, `limit?`, `cursor?` |
| GET | `/community/search?q=` | User | Query: `q`, `commodity?`, `limit?` |
| POST | `/community/questions/similar` | User | `{ title (min 10), commodity }` — cek pertanyaan mirip sebelum posting |
| POST | `/community/questions` | User | `{ title (min 10), body, commodity, tags? (max 3), photos? (max 4), fromScanId? }` — rate limit 5/jam/user |
| GET | `/community/tags?commodity=` | User | — |
| GET | `/community/questions/:id` | User | — |
| PATCH | `/community/questions/:id` | User | `{ title?, body?, tags? (max 3) }` |
| DELETE | `/community/questions/:id` | User | — |
| POST | `/community/questions/:id/vote` | User | `{ value: 1\|-1\|0 }` — rate limit 100/jam/user |
| GET | `/community/questions/:id/replies?sort=TOP\|NEWEST` | User | — |
| POST | `/community/questions/:id/replies` | User | `{ body (min 10), parentId? }` — rate limit 20/jam/user |
| GET | `/community/replies/:id/children?limit=&cursor=` | User | Reply berjenjang, load more |
| POST | `/community/replies/:id/vote` | User | `{ value: 1\|-1\|0 }` |
| POST | `/community/replies/:id/best` | User | tandai jawaban terbaik |
| DELETE | `/community/replies/:id/best` | User | batalkan tandai |
| DELETE | `/community/replies/:id` | User | — |
| GET | `/community/users/:id` | User | profil publik user |
| POST | `/community/reports` | User | `{ targetType: "QUESTION"\|"REPLY", targetId, reason: "SPAM"\|"HARASSMENT"\|"MISINFORMATION"\|"OFF_TOPIC"\|"OTHER", note? }` |

### 3.8 Learning (`/learning`)

| Method | Path | Auth | Body |
|---|---|---|---|
| GET | `/learning/map?commodity=` | User | — |
| GET | `/learning/levels/:id` | User | — |
| GET | `/learning/units/:id/lessons` | User | — |
| GET | `/learning/units/:id/bundle` | User | — |
| GET | `/learning/lessons/:id` | User | — |
| POST | `/learning/lessons/:id/position` | User | `{ positionSeconds (int ≥0) }` |
| POST | `/learning/lessons/:id/complete` | User | `{ watchedPercent? (0-100), durationSeconds? }` |
| GET | `/learning/exercises/:lessonId` | User | — |
| POST | `/learning/exercises/:lessonId/submit` | User | `{ answers: [{ exerciseId, answer }] (min 1), durationSeconds? }` |
| GET | `/learning/quizzes/:id` | User | — |
| POST | `/learning/quizzes/:id/submit` | User | `{ answers: [{ questionId, answer }] (min 1) }` |
| POST | `/learning/final-tests/:id/start` | User | — |
| POST | `/learning/final-tests/:id/submit` | User | `{ attemptId, answers: [{ questionId, answer }] (min 1) }` |

### 3.9 Gamification (`/gamification`)

| Method | Path | Auth | Body |
|---|---|---|---|
| GET | `/gamification/stats` | User | — |
| GET | `/gamification/xp-history?limit=&cursor=` | User | — |
| GET | `/gamification/badges` | User | — |
| POST | `/gamification/streak-freeze` | User | — (beli pakai poin/XP, cek response buat saldo) |

### 3.10 Notifications (`/notifications`)

| Method | Path | Auth | Body |
|---|---|---|---|
| GET | `/notifications?unreadOnly=&limit=&cursor=` | User | — |
| POST | `/notifications/:id/read` | User | — |
| POST | `/notifications/read-all` | User | — |
| PUT | `/notifications/preferences` | User | `{ scanReminder, scanReminderDays (≥1), replyReceived, bestAnswerMarked, streakWarning, streakWarningHour (0-23) }` — semua field wajib diisi (PUT, bukan PATCH) |

### 3.11 Admin (`/admin`) — semua butuh role `ADMIN`

Bikin akun admin dulu (lihat 4.1 di bawah) sebelum coba modul ini.

| Method | Path | Body / Query |
|---|---|---|
| GET | `/admin/content?status=&type=` | Query `status: ContentStatus`, `type: ContentType` |
| POST | `/admin/content/:id/publish` | body sesuai `PublishContentDto` |
| GET | `/admin/reports?status=` | Query `status: ReportStatus` |
| POST | `/admin/reports/:id/resolve` | body sesuai `ResolveReportDto` |
| GET | `/admin/scan-flags?status=&commodity=` | — |
| POST | `/admin/scan-flags/:id/resolve` | body sesuai `ResolveScanFlagDto` |
| GET | `/admin/vision/metrics?commodity=&from=&to=` | Query `commodity` wajib |
| POST | `/admin/vision/model` | body sesuai `PublishModelDto` |
| GET | `/admin/rag/documents?commodity=` | — |
| POST | `/admin/rag/documents` | body sesuai `AddRagDocumentDto` |
| DELETE | `/admin/rag/documents/:id` | — |
| GET | `/admin/llm/usage?from=&to=` | — |
| PATCH | `/admin/llm/providers/:id` | body sesuai `UpdateLlmProviderDto` |
| GET | `/admin/metrics?from=&to=` | Metrik platform keseluruhan |

Body DTO admin di atas nggak dirinci di sini karena field-nya banyak dan jarang dites manual — buka Swagger UI (`/api/docs`) buat lihat schema `PublishContentDto`, `ResolveReportDto`, dll secara lengkap dan interaktif.

### 3.12 Health

| Method | Path | Auth |
|---|---|---|
| GET | `/health` | Public |

---

## 4. Hal-hal yang sering bikin bingung

### 4.1 Cara jadi Admin buat testing `/admin/*`

Tidak ada endpoint publik buat naikin role. Cara paling cepat lokal: signup biasa lewat Postman, lalu update langsung di database:

```bash
npx prisma studio
```
Buka tabel `User`, cari akun kamu, ubah field `roles` jadi include `ADMIN` (field-nya array Role: `["USER", "ADMIN"]`). Sign in ulang biar dapet access token baru dengan role terbaru (JWT nyimpen `roles` di payload saat sign-in/refresh, jadi token lama sebelum diubah tidak otomatis punya akses admin).

### 4.2 Enum yang salah ketik = 400 diam-diam susah dibaca

Semua field enum (`Commodity`, `PlantStatus`, dst) di-cek strict oleh `class-validator`. Kalau kamu kirim `"cabai"` (huruf kecil) padahal servernya expect `"CABAI"`, hasilnya `400` dengan `msg` semacam `{ "commodity": ["commodity must be a valid enum value"] }`. Kalau ragu nilai enum apa aja yang valid, cek Swagger UI (`/api/docs`) — semua enum ke-render sebagai dropdown di sana.

### 4.3 `forbidNonWhitelisted` aktif

Body yang punya field di luar yang didefinisikan DTO akan **ditolak 400**, bukan diabaikan. Jangan asal nempel field ekstra pas nyusun contoh body sendiri — samain persis sama tabel section 3.

### 4.4 Contoh bentuk error validasi

```json
{ "msg": { "email": ["Format email tidak valid."], "password": ["Password minimal 8 karakter."] } }
```

### 4.5 Contoh bentuk error umum (401/403/404/dst)

```json
{ "msg": "Token kedaluwarsa." }
```

### 4.6 Rate limit

Default global **120 request/menit/user** (`THROTTLE_LIMIT` di `.env`). Beberapa endpoint override lebih ketat (lihat catatan di tabel: auth 10/menit/IP, create question 5/jam, create reply 20/jam, vote 100/jam, upload 30/jam). Kena limit → `429`.

### 4.7 `DELETE /users/me` balikin `200`, bukan `204`

Kalau di Postman kamu expect body kosong dan dapet error parsing JSON, itu bukan bug — endpoint ini memang sengaja balikin `{ msg, data }` seperti biasa (lihat komentar di `users.controller.ts`).

---

## 5. (Opsional) Import cepat — Environment JSON

Kalau males isi manual, import file ini sebagai Postman Environment (`Import` → pilih file, atau paste sebagai raw text lalu save as `.json`):

```json
{
  "name": "TANDUR Local",
  "values": [
    { "key": "baseUrl", "value": "http://localhost:3000/api", "enabled": true },
    { "key": "accessToken", "value": "", "enabled": true },
    { "key": "refreshToken", "value": "", "enabled": true },
    { "key": "userId", "value": "", "enabled": true },
    { "key": "plantId", "value": "", "enabled": true },
    { "key": "scanId", "value": "", "enabled": true },
    { "key": "questionId", "value": "", "enabled": true }
  ]
}
```

---

**Sebelum mulai:** pastikan server-nya nyala dulu (`npm run start:dev`) dan `.env` udah keisi (`DATABASE_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` minimal). Cek `GET /health` sebagai langkah pertama selalu — kalau itu gagal, semua endpoint lain juga bakal gagal duluan sebelum sempat ngetes logic-nya.
