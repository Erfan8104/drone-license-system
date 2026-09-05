# سامانه مدیریت و صدور مجوز پهپاد

## Phase 6 — Admin Panel + Company Management + Workflow Hardening

روی پایه Phase 5.5 (پنل شرکت + Geographic Dispatch)، این فاز یک لایه مدیریت (Admin) کامل
اضافه کرد و چند نقطه‌ضعف باقی‌مانده از Phase 5.5 را برطرف کرد:

1. **پنل مدیریت (Admin)**: مشاهده/جستجو/فیلتر لیست شرکت‌ها، جزئیات هر شرکت، و کنترل
   Workflow وضعیت شرکت (`PENDING → ACTIVE`, `PENDING → REJECTED`, `ACTIVE → SUSPENDED`,
   `SUSPENDED → ACTIVE`, `ACTIVE → REJECTED`) با یک ماتریس Transition مشخص در Backend.
2. **فعال/غیرفعال‌سازی محدوده فعالیت (Service Area)** توسط خود شرکت یا توسط Admin —
   Geographic Matching فقط محدوده‌های `ACTIVE` را در نظر می‌گیرد.
3. **Audit Log ساده** برای رویدادهای مهم (تغییر وضعیت شرکت، فعال/غیرفعال شدن محدوده فعالیت،
   تأیید/رد درخواست).
4. **Migration واقعی و کامل Prisma** — تا پیش از این فاز، Schema تغییر کرده بود ولی
   هیچ فایل migration واقعی در ریپازیتوری نبود. اکنون `backend/prisma/migrations/`
   شامل تاریخچه کامل و قابل بازسازی از صفر است.
5. **نظارت Admin روی درخواست‌ها** (فقط مشاهده — Admin وضعیت Application را مستقیماً
   تغییر نمی‌دهد؛ آن Workflow همچنان دست Applicant/Company است).

قابلیت‌های Phase 5.5 (Geographic Matching با `ST_Intersects`، مدل `ApplicationDispatch`،
Approve اتمیک، Reject Workflow) بدون تغییر معماری حفظ شدند — فقط جایی که لازم بود
(مثلاً بررسی وضعیت Company) سخت‌گیرانه‌تر شدند.

## پیش‌نیازها

* Docker و Docker Compose
* (اختیاری برای اجرای local بدون Docker) Node.js 20+

## اجرای پروژه با Docker (روش پیشنهادی)

```bash
# 1) کپی فایل‌های env نمونه
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# 2) بالا آوردن سرویس‌ها
docker compose up --build

# 3) اجرای Migrationها (در ترمینال دیگر، پس از بالا آمدن backend)
docker compose exec backend npx prisma migrate deploy

# 4) ساخت اولین حساب ADMIN (تنها راه مجاز — هیچ endpoint عمومی برای این کار وجود ندارد)
docker compose exec -e ADMIN_EMAIL=admin@example.com -e ADMIN_PASSWORD='Str0ngP@ss!' \
  -e ADMIN_FULL_NAME="مدیر سیستم" backend npm run seed
```

پس از اجرا:

* Frontend: http://localhost:5173
* Backend Health Check: http://localhost:4000/api/health
* PostgreSQL (با PostGIS): `localhost:5432` (user: `postgres` / pass: `postgres` / db: `drone_license`)

> نکته: extension پستجیس به‌صورت خودکار هنگام اولین بالا آمدن کانتینر Postgres (از طریق
> `backend/prisma/sql/001_enable_postgis.sql`) فعال می‌شود. اگر از یک Volume قدیمی
> (بدون PostGIS) استفاده می‌کنید، به‌صورت دستی اجرا کنید:
> ```bash
> docker compose exec postgres psql -U postgres -d drone_license -c "CREATE EXTENSION IF NOT EXISTS postgis;"
> ```

### اگر از یک دیتابیس Phase 5.5 موجود (غیر خالی) ادامه می‌دهید

چون تا پیش از Phase 6 هیچ فایل migration واقعی در ریپازیتوری نبود، اگر دیتابیس شما از
قبل Schema معادل Phase 5.5 را دارد (بدون جدول `_prisma_migrations`)، اجرای مستقیم
`prisma migrate deploy` با خطای «دیتابیس خالی نیست» متوقف می‌شود. راه‌حل استاندارد Prisma:

```bash
# migration اول را «از قبل اعمال‌شده» علامت بزن (چون جداولش از قبل وجود دارند)
docker compose exec backend npx prisma migrate resolve --applied 20260701000000_init

# سپس فقط migration جدید Phase 6 اعمال می‌شود
docker compose exec backend npx prisma migrate deploy
```

برای یک دیتابیس کاملاً خالی (Volume جدید)، همان دستور ساده `prisma migrate deploy`
(یا `prisma migrate dev` در محیط توسعه) هر دو migration را به‌ترتیب اعمال می‌کند.

## اجرای Local بدون Docker (اختیاری)

### Backend
```bash
cd backend
cp .env.example .env
npm install
npx prisma generate
npx prisma migrate dev
npm run seed        # ساخت اولین حساب ADMIN (از ADMIN_EMAIL/ADMIN_PASSWORD در .env می‌خواند)
npm run dev
```

### Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

## ساختار پروژه

```text
drone-license-system/
├── frontend/     Vue 3 + TypeScript + Vite + Tailwind + Pinia
│   └── src/
│       ├── layouts/    ApplicantLayout / CompanyLayout / AdminLayout
│       ├── pages/
│       │   ├── applicant/
│       │   ├── company/
│       │   └── admin/      ← Phase 6
│       ├── services/, stores/, types/
├── backend/      Express + TypeScript + Prisma + PostgreSQL (+ PostGIS)
│   └── src/modules/
│       ├── auth/ users/ drones/ applications/ flight-areas/
│       ├── company/
│       └── admin/           ← Phase 6
│   └── prisma/
│       ├── schema.prisma
│       ├── migrations/      ← Phase 6: تاریخچه کامل و واقعی
│       └── seed.ts          ← Phase 6: ساخت اولین ADMIN
└── docker-compose.yml
```

## نقش‌ها و نحوه ساخت هر کدام

| نقش | نحوه ساخت |
|---|---|
| `APPLICANT` | `POST /api/auth/register` (ثبت‌نام عمومی) |
| `COMPANY`   | `POST /api/auth/register/company` (وضعیت اولیه شرکت: `PENDING`) |
| `ADMIN`     | **فقط** از طریق `npm run seed` / `npx prisma db seed` — هیچ endpoint عمومی وجود ندارد |

## Endpointهای این فاز (Phase 6)

```text
GET   /api/admin/dashboard                          → خلاصه آماری سیستم

GET   /api/admin/companies                          → لیست شرکت‌ها (pagination + search + status filter)
GET   /api/admin/companies/:id                      → جزئیات شرکت + کاربران + محدوده‌ها + آمار
PATCH /api/admin/companies/:id/status               → تغییر وضعیت شرکت { status, reason? }

GET    /api/admin/companies/:id/service-areas              → لیست محدوده‌های فعالیت شرکت
POST   /api/admin/companies/:id/service-areas               → ایجاد محدوده فعالیت برای شرکت
PATCH  /api/admin/companies/:id/service-areas/:areaId        → ویرایش محدوده فعالیت
PATCH  /api/admin/companies/:id/service-areas/:areaId/status → فعال/غیرفعال کردن محدوده
DELETE /api/admin/companies/:id/service-areas/:areaId        → حذف محدوده فعالیت

GET   /api/admin/applications    → نظارت (فقط خواندنی) بر درخواست‌ها با فیلتر status/تاریخ/متقاضی/شرکت تأییدکننده

PATCH /api/company/service-areas/:id/status   → فعال/غیرفعال‌سازی محدوده فعالیت توسط خود شرکت
```

تمام Endpointهای بالا با `authMiddleware` + `roleMiddleware(['ADMIN'])` محافظت می‌شوند
(به‌جز خط آخر که برای `COMPANY` است). Endpointهای Phaseهای قبلی بدون تغییر باقی مانده‌اند.

## ماتریس Transition وضعیت شرکت (Backend-Enforced)

```text
PENDING   → ACTIVE     (تأیید توسط Admin)
PENDING   → REJECTED   (رد توسط Admin)
ACTIVE    → SUSPENDED  (تعلیق توسط Admin)
ACTIVE    → REJECTED
SUSPENDED → ACTIVE     (بازگرداندن به فعال)

هر Transition دیگری (مثلاً REJECTED → ACTIVE) رد می‌شود: 400 INVALID_STATUS_TRANSITION
```

**تعلیق (Suspend) فقط روی اقدامات آینده اثر می‌گذارد**: Dispatchهای موجود و
Applicationهای قبلاً تأییدشده دست‌نخورده می‌مانند؛ فقط شرکت دیگر در Matchingهای جدید
شرکت نمی‌کند و نمی‌تواند Application جدیدی را Approve/Reject کند (چه فرصت Matching
باشد چه Dispatch از قبل موجود).

## معماری Geographic Matching (بدون تغییر نسبت به Phase 5.5)

فقط شرکتی Eligible است که همزمان:

```text
Company.status = ACTIVE
AND CompanyServiceArea.status = ACTIVE
AND ST_Intersects(serviceArea.geometry, flightArea.geometry)   -- به‌صورت raw SQL در PostgreSQL
```

باشد. این مقایسه همیشه توسط PostGIS (`ST_Intersects` + `ST_GeomFromGeoJSON`) در دیتابیس
انجام می‌شود، نه با مقایسه Polygon در جاوااسکریپت (`backend/src/modules/applications/dispatch.service.ts`).

## Approve/Reject (بدون تغییر منطق نسبت به Phase 5.5 — فقط سخت‌گیرانه‌تر)

* **Approve** یک Transaction اتمیک است: Dispatch شرکت جاری ابتدا به `APPROVED` تغییر
  می‌کند، سپس یک `UPDATE ... WHERE approvedCompanyId IS NULL` روی خود Application
  اجرا می‌شود (Compare-And-Swap با تکیه بر Row Locking پستگرس) — فقط اولین شرکتی که
  به این شرط برسد برنده می‌شود؛ بقیه با خطای `409 APPLICATION_ALREADY_APPROVED` مواجه
  می‌شوند و Dispatch آن‌ها Rollback می‌شود (هرگز دو شرکت هم‌زمان `APPROVED` نمی‌مانند).
  Phase 6 یک شرط اضافه کرد: شرکت باید `ACTIVE` باشد وگرنه حتی قبل از شروع Transaction
  با `403 COMPANY_INACTIVE` رد می‌شود.
* **Reject** فقط Dispatch همان شرکت را رد می‌کند؛ Application فقط وقتی `REJECTED`
  می‌شود که همه Dispatchهای PENDING/VIEWED به REJECTED رسیده باشند (نه صرفاً یکی).

هر دو عملیات یک رکورد `AuditLog` (`APPLICATION_APPROVED` / `APPLICATION_REJECTED`) ثبت می‌کنند.

## Audit Log

مدل ساده `AuditLog` (`id, actorUserId, action, entityType, entityId, metadata, createdAt`)
برای این رویدادها ثبت می‌شود:

```text
COMPANY_APPROVED, COMPANY_REJECTED, COMPANY_SUSPENDED, COMPANY_REACTIVATED,
SERVICE_AREA_ACTIVATED, SERVICE_AREA_DEACTIVATED,
APPLICATION_APPROVED, APPLICATION_REJECTED
```

در حال حاضر Audit Log هیچ UI اختصاصی ندارد (خارج از محدوده Phase 6)؛ مستقیماً از دیتابیس
قابل بررسی است:
```sql
SELECT * FROM audit_logs ORDER BY "createdAt" DESC LIMIT 50;
```

## Prisma Migrations

```text
backend/prisma/migrations/
├── 20260701000000_init/                      → کل Schema تا پایان Phase 5.5 (بازسازی از صفر)
└── 20260904000000_phase6_admin_audit_log/     → AuditLog + Company.statusReason
```

دستورات استاندارد:
```bash
npx prisma migrate dev       # محیط توسعه (تعاملی)
npx prisma migrate deploy    # محیط production/CI (غیرتعاملی)
npx prisma generate          # تولید Prisma Client
```

## وضعیت فعلی

* ✅ همه موارد Phase 0 تا 5.5 (بدون تغییر معماری، بدون حذف قابلیت)
* ✅ Admin authentication (نقش ADMIN موجود، فقط از طریق Seed ساخته می‌شود)
* ✅ Admin Layout + Dashboard + Company List (search/filter/pagination) + Company Detail
* ✅ Admin Applications Monitoring (فقط خواندنی)
* ✅ ماتریس Transition وضعیت شرکت (Backend-enforced، رد Transitionهای نامعتبر)
* ✅ Company Suspension/Rejection Workflow (فقط روی اقدامات آینده اثر دارد)
* ✅ Service Area Activation/Deactivation (توسط Company و Admin) — Matching فقط ACTIVE می‌بیند
* ✅ Audit Log ساده برای رویدادهای کلیدی
* ✅ Role Guard کامل در Backend (`roleMiddleware`) و Frontend (`router.beforeEach` + `meta.roles`)
* ✅ Geographic Matching با PostGIS (`ST_Intersects`) حفظ شد — بدون تغییر
* ✅ Atomic Approval حفظ و سخت‌گیرانه‌تر شد (بررسی اضافه وضعیت ACTIVE شرکت)
* ✅ Cross-company access غیرممکن (companyId همیشه از JWT، هرگز از client)
* ✅ Prisma Migrations واقعی و کامل داخل ریپازیتوری
* ✅ Backend build (`tsc`) و Frontend build (`vue-tsc` + `vite build`) بدون خطا
* ⬜ Map preview برای Service Areaها در صفحه جزئیات Admin (فعلاً فقط لیست متنی — گسترش ساده در فاز بعد)
* ⬜ Payment، Notification، QR، PDF License، Airspace Zones کامل — فازهای بعدی (طبق تصمیم صریح این Phase)

## تست‌های End-to-End پیشنهادی

```text
1. ساخت اولین Admin با npm run seed
2. ورود Admin → مشاهده Dashboard خالی
3. ثبت‌نام یک شرکت جدید → وضعیت PENDING
4. ورود Admin → /admin/companies → مشاهده شرکت PENDING → فعال‌سازی (PENDING → ACTIVE)
5. ورود با حساب شرکت → تعریف محدوده فعالیت → ذخیره (وضعیت پیش‌فرض ACTIVE)
6. ورود با حساب متقاضی → ایجاد درخواست → رسم محدوده پرواز → ارسال
7. بررسی: درخواست DISPATCHED می‌شود (چون شرکت ACTIVE + محدوده ACTIVE + تداخل جغرافیایی)
8. ورود Admin → تعلیق شرکت (ACTIVE → SUSPENDED)
9. ورود با حساب شرکت → تلاش برای Approve درخواست موجود → رد می‌شود (403 COMPANY_INACTIVE)
10. ورود Admin → بازگرداندن شرکت به ACTIVE (SUSPENDED → ACTIVE) → اکنون Approve موفق می‌شود
11. تست Matching منفی: غیرفعال‌کردن محدوده فعالیت (ACTIVE → INACTIVE) → درخواست جدید دیگر برای
    این شرکت Dispatch نمی‌شود
12. تست Concurrency: دو شرکت هم‌زمان روی یک Application، Approve بزنند → فقط یکی موفق می‌شود
    (دیگری 409 APPLICATION_ALREADY_APPROVED می‌گیرد)
13. تست Reject: یک شرکت Reject کند، شرکت دیگر هنوز PENDING باشد → Application فعال می‌ماند؛
    وقتی همه رد کنند → Application = REJECTED
14. تست Invalid Transition: تلاش برای REJECTED → ACTIVE از طریق /admin/companies/:id/status
    → 400 INVALID_STATUS_TRANSITION
```

## فاز بعدی

**Phase 7 (پیشنهادی)**: Airspace Zones کامل (مناطق ممنوعه/محدود/هشدار) با بررسی خودکار
تداخل محدوده پرواز، و/یا شروع Document Management و QR برای مجوزهای صادرشده.
