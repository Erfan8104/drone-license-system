import api from './api';
import type { ApiSuccess } from '@/types/api';
import type { Drone } from '@/types/drone';

export interface DroneInput {
  model: string;
  serialNumber: string;
  manufacturer: string;
  weightKg: number;
  maxAltitudeM: number;
}

export async function listDrones(): Promise<Drone[]> {
  const res = await api.get<ApiSuccess<{ items: Drone[] }>>('/drones');
  return res.data.data.items;
}

export async function getDrone(id: string): Promise<Drone> {
  const res = await api.get<ApiSuccess<{ drone: Drone }>>(`/drones/${id}`);
  return res.data.data.drone;
}

export async function createDrone(input: DroneInput): Promise<Drone> {
  const res = await api.post<ApiSuccess<{ drone: Drone }>>('/drones', input);
  return res.data.data.drone;
}

export async function updateDrone(id: string, input: Partial<DroneInput>): Promise<Drone> {
  const res = await api.patch<ApiSuccess<{ drone: Drone }>>(`/drones/${id}`, input);
  return res.data.data.drone;
}

export async function deleteDrone(id: string): Promise<void> {
  await api.delete(`/drones/${id}`);
}
