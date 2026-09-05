-- Phase 5.5 — ایندکس اختیاری برای بهبود کارایی Geographic Matching (ST_Intersects)
--
-- ستون‌های flight_areas.geometry و company_service_areas.geometry از نوع Json (GeoJSON)
-- هستند؛ در Query از ST_GeomFromGeoJSON برای تبدیل آن‌ها به Geometry واقعی PostGIS در
-- لحظه اجرای Query استفاده می‌شود (بدون نیاز به migration/ستون اضافه یا ریسک از دست رفتن
-- داده‌های قبلی Phase 5). این اسکریپت (اختیاری) یک Functional GIST Index دقیقاً روی همان
-- عبارت تبدیل ایجاد می‌کند تا PostgreSQL بتواند در حجم بالای داده از آن استفاده کند.
--
-- این migration توسط Prisma مدیریت نمی‌شود (چون روی expression است، نه یک ستون ساده) و
-- باید یک‌بار به‌صورت دستی اجرا شود (کاملاً اختیاری؛ نبود آن باعث خطا نمی‌شود، فقط روی
-- کارایی در دیتاست‌های بزرگ تأثیر دارد):
--
--   docker compose exec postgres psql -U postgres -d drone_license \
--     -f /dev/stdin < backend/prisma/sql/002_spatial_indexes.sql
--
-- یا:
--   psql "$DATABASE_URL" -f backend/prisma/sql/002_spatial_indexes.sql

CREATE INDEX IF NOT EXISTS flight_areas_geom_gist_idx
  ON flight_areas
  USING GIST ((ST_SetSRID(ST_GeomFromGeoJSON(geometry::text), 4326)));

CREATE INDEX IF NOT EXISTS company_service_areas_geom_gist_idx
  ON company_service_areas
  USING GIST ((ST_SetSRID(ST_GeomFromGeoJSON(geometry::text), 4326)))
  WHERE status = 'ACTIVE';
