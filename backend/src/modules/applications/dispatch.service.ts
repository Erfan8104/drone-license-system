import { Prisma } from '@prisma/client';
import { prisma } from '../../config/prisma';

// Phase 5.5 — Geographic Matching + Application Dispatch
//
// وقتی یک درخواست Submit می‌شود، محدوده پرواز آن (FlightArea Polygon) با محدوده‌های
// فعالیت شرکت‌های ACTIVE مقایسه می‌شود.
//
// geometry محدوده‌ها در دیتابیس به‌صورت Json ذخیره شده است.
// برای انجام Spatial Query با PostGIS، GeoJSON را به Geometry تبدیل می‌کنیم.

interface EligibleCompanyRow {
  companyId: string;
}

async function findEligibleCompanyIds(flightAreaGeometry: unknown): Promise<string[]> {
  const geoJsonText = JSON.stringify(flightAreaGeometry);

  const rows = await prisma.$queryRaw<EligibleCompanyRow[]>(
    Prisma.sql`
      SELECT DISTINCT csa."companyId" AS "companyId"
      FROM "company_service_areas" csa
      INNER JOIN "companies" c
        ON c.id = csa."companyId"
      WHERE csa.status = 'ACTIVE'
        AND c.status = 'ACTIVE'
        AND ST_Intersects(
          ST_SetSRID(
            ST_GeomFromGeoJSON(csa.geometry::json),
            4326
          ),
          ST_SetSRID(
            ST_GeomFromGeoJSON(${geoJsonText}::json),
            4326
          )
        )
    `,
  );

  return rows.map((row) => row.companyId);
}

export interface DispatchResult {
  status: 'DISPATCHED' | 'NO_COMPANY_FOUND';
  companyIds: string[];
}

// اجرای Matching + ایجاد ApplicationDispatch
export async function dispatchApplication(
  applicationId: string,
  flightAreaGeometry: unknown,
): Promise<DispatchResult> {
  const companyIds = await findEligibleCompanyIds(flightAreaGeometry);

  if (companyIds.length === 0) {
    await prisma.licenseApplication.update({
      where: { id: applicationId },
      data: {
        status: 'NO_COMPANY_FOUND',
      },
    });

    return {
      status: 'NO_COMPANY_FOUND',
      companyIds: [],
    };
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
      data: {
        status: 'DISPATCHED',
      },
    });
  });

  return {
    status: 'DISPATCHED',
    companyIds,
  };
}
