import api from './api';
import type { ApiSuccess } from '@/types/api';
import type { ActivityType, LicenseApplication } from '@/types/application';
import type { GeoJsonPolygon } from '@/types/flightArea';

export interface ApplicationDraftInput {
  droneId?: string;
  activityType?: ActivityType;
  description?: string;
  flightDate?: string;
  flightTimeFrom?: string;
  flightTimeTo?: string;
  maxAltitudeM?: number;
  applicantCity?: string;
  flightProvince?: string;
  flightCity?: string;
  applicantPostalCode?: string;
  applicantAddress?: string;
  teamMemberIds?: string[];
  permitDocument?: File;
  permitOrganizationName?: string;
  nationalCardDocument?: File;
  activityLicenseDocument?: File;
  flightArea?: {
    geometry: GeoJsonPolygon;
    centerLat: number;
    centerLng: number;
  };
}

export async function listApplications(): Promise<LicenseApplication[]> {
  const res = await api.get<ApiSuccess<{ items: LicenseApplication[] }>>('/applications');
  return res.data.data.items;
}

export async function getApplication(id: string): Promise<LicenseApplication> {
  const res = await api.get<ApiSuccess<{ application: LicenseApplication }>>(`/applications/${id}`);
  return res.data.data.application;
}

export async function createApplication(input: ApplicationDraftInput): Promise<LicenseApplication> {
  const res = await api.post<ApiSuccess<{ application: LicenseApplication }>>(
    '/applications',
    buildApplicationFormData(input),
  );
  return res.data.data.application;
}

export async function updateApplication(
  id: string,
  input: ApplicationDraftInput,
): Promise<LicenseApplication> {
  const res = await api.patch<ApiSuccess<{ application: LicenseApplication }>>(
    `/applications/${id}`,
    buildApplicationFormData(input),
  );
  return res.data.data.application;
}

function buildApplicationFormData(input: ApplicationDraftInput): FormData {
  const formData = new FormData();

  Object.entries(input).forEach(([key, value]) => {
    if (value === undefined || value === null || key === 'permitDocument') return;
    if (Array.isArray(value)) {
      formData.append(key, JSON.stringify(value));
      return;
    }
    if (typeof value === 'object') return;
    formData.append(key, String(value));
  });

  if (input.permitDocument) formData.append('permitDocument', input.permitDocument);
  if (input.nationalCardDocument)
    formData.append('nationalCardDocument', input.nationalCardDocument);
  if (input.activityLicenseDocument) {
    formData.append('activityLicenseDocument', input.activityLicenseDocument);
  }
  if (input.flightArea) formData.append('flightArea', JSON.stringify(input.flightArea));

  return formData;
}

export async function deleteApplication(id: string): Promise<void> {
  await api.delete(`/applications/${id}`);
}

export async function submitApplication(id: string): Promise<LicenseApplication> {
  const res = await api.post<ApiSuccess<{ application: LicenseApplication }>>(
    `/applications/${id}/submit`,
  );
  return res.data.data.application;
}
