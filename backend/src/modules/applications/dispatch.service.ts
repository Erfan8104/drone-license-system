import { Prisma } from '@prisma/client';
import { prisma } from '../../config/prisma';
import {
  notifyApplicationStatusChange,
  notifyCompanyUsers,
} from '../notifications/notifications.service';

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
      data: { status: 'NO_COMPANY_FOUND' },
    });

    await notifyApplicationStatusChange(
      applicationId,
      'عدم یافتن شرکت مناسب',
      'در حال حاضر شرکتی برای بررسی محدوده پروازی درخواست شما یافت نشد. کارشناسان ما به‌زودی موضوع را پیگیری می‌کنند.',
    );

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

  await notifyApplicationStatusChange(
    applicationId,
    'درخواست شما ارسال شد',
    'درخواست مجوز پرواز شما برای بررسی به شرکت‌(های) مربوطه ارسال شد.',
  );

  // Phase 1 (company-panel) — به کاربر(های) هر شرکتِ واجد شرایط اعلان می‌دهیم که
  // یک درخواست جدید در انتظار بررسی آن‌ها قرار گرفته است.
  await Promise.all(
    companyIds.map((companyId) =>
      notifyCompanyUsers(
        companyId,
        'درخواست جدید برای بررسی',
        'یک درخواست مجوز پرواز جدید برای بررسی به شرکت شما ارسال شد.',
        applicationId,
      ),
    ),
  );

  return { status: 'DISPATCHED', companyIds };
}
