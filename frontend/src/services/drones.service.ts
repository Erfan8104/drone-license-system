import api from './api';
import type { ApiSuccess } from '@/types/api';
import type { Drone, DroneType } from '@/types/drone';

export interface DroneFormInput {
  droneType: DroneType;
  model: string;
  serialNumber: string; // شماره سریال اصلی
  bodySerialNumber: string; // شماره سریال بدنه
  controllerSerialNumber: string; // شماره سریال کنترلر
  registrationNumber?: string;
  manufacturer: string;
  weightKg?: number; // حالا اختیاری
  maxAltitudeM?: number; // حالا اختیاری
  rangeKm?: number;
  serialImage?: File | null;
  propellerImages?: File[];
  overallImage?: File | null;
}

export function resolveAssetUrl(url: string): string {
  const base = (import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000/api').replace(
    /\/api\/?$/,
    '',
  );
  return `${base}${url}`;
}

function buildFormData(input: Partial<DroneFormInput>): FormData {
  const formData = new FormData();

  const scalarFields: (keyof DroneFormInput)[] = [
    'droneType',
    'model',
    'serialNumber',
    'bodySerialNumber',
    'controllerSerialNumber',
    'registrationNumber',
    'manufacturer',
    'rangeKm',
  ];

  scalarFields.forEach((key) => {
    const value = input[key];
    if (value !== undefined && value !== null && value !== '') {
      formData.append(key, String(value));
    }
  });

  // وزن و ارتفاع فقط اگر مقدار داشته باشند
  if (input.weightKg !== undefined) formData.append('weightKg', String(input.weightKg));
  if (input.maxAltitudeM !== undefined) formData.append('maxAltitudeM', String(input.maxAltitudeM));

  if (input.serialImage) formData.append('serialImage', input.serialImage);
  if (input.overallImage) formData.append('overallImage', input.overallImage);
  (input.propellerImages ?? []).forEach((file) => formData.append('propellerImages', file));

  return formData;
}

export async function listDrones(): Promise<Drone[]> {
  const res = await api.get<ApiSuccess<{ items: Drone[] }>>('/drones');
  return res.data.data.items;
}

export async function getDrone(id: string): Promise<Drone> {
  const res = await api.get<ApiSuccess<{ drone: Drone }>>(`/drones/${id}`);
  return res.data.data.drone;
}

export async function createDrone(input: DroneFormInput): Promise<Drone> {
  const formData = buildFormData(input);
  const res = await api.post<ApiSuccess<{ drone: Drone }>>('/drones', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data.data.drone;
}

export async function updateDrone(id: string, input: Partial<DroneFormInput>): Promise<Drone> {
  const formData = buildFormData(input);
  const res = await api.patch<ApiSuccess<{ drone: Drone }>>(`/drones/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data.data.drone;
}

export async function deleteDroneImage(droneId: string, imageId: string): Promise<void> {
  await api.delete(`/drones/${droneId}/images/${imageId}`);
}

export async function deleteDrone(id: string): Promise<void> {
  await api.delete(`/drones/${id}`);
}
