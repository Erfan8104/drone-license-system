-- Phase 5 — فعال‌سازی PostGIS
-- این اسکریپت باید یک‌بار پس از اولین migrate روی دیتابیس اجرا شود.
-- Prisma به‌صورت مستقیم مدیریت extension را انجام نمی‌دهد؛ به همین دلیل جدا نگه داشته شده است.
--
-- اجرای دستی:
--   docker compose exec postgres psql -U postgres -d drone_license -f /dev/stdin < backend/prisma/sql/001_enable_postgis.sql
-- یا از طریق psql:
--   psql "$DATABASE_URL" -f backend/prisma/sql/001_enable_postgis.sql

CREATE EXTENSION IF NOT EXISTS postgis;

-- یادداشت: ستون flight_areas.geometry در حال حاضر از نوع Json (GeoJSON) در Prisma تعریف شده
-- تا سازگاری کامل با Prisma Client حفظ شود. در Phase 6 هنگام پیاده‌سازی Intersection Check،
-- یک ستون کمکی geometry(Polygon, 4326) با Trigger sync یا با raw SQL مستقیم اضافه خواهد شد.
