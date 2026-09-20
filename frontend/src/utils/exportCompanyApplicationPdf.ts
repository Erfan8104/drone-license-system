import type { CompanyApplicationDetail } from '@/types/company';
import { downloadApplicationPdf } from './applicationPdf';

export async function exportCompanyApplicationPdf(detail: CompanyApplicationDetail) {
  const { application, dispatch } = detail;

  await downloadApplicationPdf({
    id: application.id,
    applicantId: application.applicant.id,
    droneId: application.drone?.id ?? null,
    drone: application.drone,
    activityType: application.activityType,
    status: application.status,
    description: application.description,
    flightDate: application.flightDate,
    flightTimeFrom: application.flightTimeFrom,
    flightTimeTo: application.flightTimeTo,
    maxAltitudeM: application.maxAltitudeM,
    flightProvince: application.flightProvince,
    flightCity: application.flightCity,
    applicantCity: application.applicantCity,
    applicantPostalCode: application.applicantPostalCode,
    applicantAddress: application.applicantAddress,
    user: {
      ...application.applicant,
      applicantProfile: application.applicant.applicantProfile ?? null,
    },
    flightArea: application.flightArea,
    teamMembers: application.teamMembers,
    createdAt: application.createdAt,
    updatedAt: dispatch.updatedAt,
    submittedAt: application.submittedAt,
    approvedCompany: application.approvedCompany,
    permitDocumentUrl: application.permitDocumentUrl,
    permitOrganizationName: application.permitOrganizationName,
    nationalCardDocumentUrl: application.nationalCardDocumentUrl,
    activityLicenseDocumentUrl: application.activityLicenseDocumentUrl,
  });
}
