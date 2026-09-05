import { defineStore } from 'pinia';
import { ref } from 'vue';
import * as dronesService from '@/services/drones.service';
import type { Drone } from '@/types/drone';

export const useDronesStore = defineStore('drones', () => {
  const drones = ref<Drone[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  async function fetchDrones() {
    loading.value = true;
    error.value = null;
    try {
      drones.value = await dronesService.listDrones();
    } catch (err: any) {
      error.value = err?.response?.data?.error?.message ?? 'خطا در دریافت لیست پهپادها';
    } finally {
      loading.value = false;
    }
  }

  async function addDrone(input: dronesService.DroneInput) {
    const drone = await dronesService.createDrone(input);
    drones.value.unshift(drone);
    return drone;
  }

  async function editDrone(id: string, input: Partial<dronesService.DroneInput>) {
    const updated = await dronesService.updateDrone(id, input);
    const index = drones.value.findIndex((d) => d.id === id);
    if (index !== -1) drones.value[index] = updated;
    return updated;
  }

  async function removeDrone(id: string) {
    await dronesService.deleteDrone(id);
    drones.value = drones.value.filter((d) => d.id !== id);
  }

  return { drones, loading, error, fetchDrones, addDrone, editDrone, removeDrone };
});
