import api from './api';
import type { ApiSuccess } from '@/types/api';
import type { FlightArea, GeoJsonPolygon } from '@/types/flightArea';

export interface FlightAreaInput {
  geometry: GeoJsonPolygon;
  centerLat: number;
  centerLng: number;
}

export async function getFlightArea(applicationId: string): Promise<FlightArea | null> {
  const res = await api.get<ApiSuccess<{ flightArea: FlightArea | null }>>(
    `/applications/${applicationId}/flight-area`,
  );
  return res.data.data.flightArea;
}

export async function saveFlightArea(
  applicationId: string,
  input: FlightAreaInput,
): Promise<FlightArea> {
  const res = await api.post<ApiSuccess<{ flightArea: FlightArea }>>(
    `/applications/${applicationId}/flight-area`,
    input,
  );
  return res.data.data.flightArea;
}

export async function deleteFlightArea(applicationId: string): Promise<void> {
  await api.delete(`/applications/${applicationId}/flight-area`);
}
