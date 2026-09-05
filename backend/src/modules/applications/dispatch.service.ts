import { Prisma } from '@prisma/client';
import { prisma } from '../../config/prisma';

// Phase 5.5 — Geographic Matching + Application Dispatch
//
// وقتی یک درخواست Submit می‌شود، باید محدوده پرواز آن (FlightArea Polygon) با محدوده‌های
// فعالیت شرکت‌های ACTIVE مقایسه شود. این مقایسه واقعاً توسط PostGIS (ST_Intersects) انجام
// می‌شود، نه با مقایسه دستی Polygonها در جاوااسکریپت. چون geometry به‌صورت GeoJSON در
// ستون Json ذخیره شده (بدون migration اضافه روی داده‌های Phase 5)، از ST_GeomFromGeoJSON
// برای تبدیل آن به Geometry واقعی در لحظه اجرای Query استفاده می‌شود.

interface EligibleCompanyRow {
  companyId: string;
}

async function findEligibleCompanyIds(flightAreaGeometry: unknown): Promise<string[]> {
  const geoJsonText = JSON.stringify(flightAreaGeometry);

  const rows = await prisma.$queryRaw<EligibleCompanyRow[]>(Prisma.sql`
    SELECT DISTINCT csa."companyId" AS "companyId"
    FROM "company_service_areas" csa
    INNER JOIN "companies" c ON c.id = csa."companyId"
    WHERE csa.status = 'ACTIVE'
      AND c.status = 'ACTIVE'
      AND ST_Intersects(
        ST_SetSRID(ST_GeomFromGeoJSON(csa.geometry::text), 4326),
        ST_SetSRID(ST_GeomFromGeoJSON(${geoJsonText}::text), 4326)
      )
  `);

  return rows.map((r) => r.companyId);
}

export interface DispatchResult {
  status: 'DISPATCHED' | 'NO_COMPANY_FOUND';
  companyIds: string[];
}

// اجرای Matching + ایجاد ApplicationDispatch به‌صورت اتمیک.
// از unique(applicationId, companyId) برای جلوگیری از Dispatch تکراری (مثلاً در اثر
// Submit مجدد به دلیل Network Retry) استفاده می‌شود؛ createMany با skipDuplicates.
export async function dispatchApplication(
  applicationId: string,
  flightAreaGeometry: unknown,
): Promise<DispatchResult> {
  const companyIds = await findEligibleCompanyIds(flightAreaGeometry);

  if (companyIds.length === 0) {
    await prisma.licenseApplication.update({
      where: { id: applicationId },
      data: { status: 'NO_COMPANY_FOUND' },
    });
    return { status: 'NO_COMPANY_FOUND', companyIds: [] };
  }

  await prisma.$transaction(async (tx) => {
    await tx.applicationDispatch.createMany({
      data: companyIds.map((companyId) => ({
        applicationId,
        companyId,
        status: 'PENDING' as const,
      })),
      skipDuplicates: true,
    });

    await tx.licenseApplication.update({
      where: { id: applicationId },
      data: { status: 'DISPATCHED' },
    });
  });

  return { status: 'DISPATCHED', companyIds };
}
