<script setup lang="ts">
// این Component بین Flight Area (Phase 5) و Company Service Area (Phase 5.5) به‌صورت
// مشترک استفاده می‌شود — یک Map Component واحد، بدون Duplicate.
import type { GeoJsonPolygon } from '@/types/flightArea';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';

const props = withDefaults(
  defineProps<{
    modelValue: GeoJsonPolygon | null;
    readOnly?: boolean;
    centerLat?: number;
    centerLng?: number;
  }>(),
  {
    readOnly: false,
    centerLat: 35.6892, // پیش‌فرض: تهران
    centerLng: 51.389,
  },
);

const emit = defineEmits<{
  (e: 'update:modelValue', value: GeoJsonPolygon | null): void;
}>();

const mapContainer = ref<HTMLDivElement | null>(null);
let map: L.Map | null = null;
let polygonLayer: L.Polygon | null = null;
let vertexMarkers: L.Marker[] = [];
let midpointMarkers: L.CircleMarker[] = [];
let drawnPoints: L.LatLng[] = [];

const isDrawing = ref(false);
// وضعیت ویرایش: وقتی true است، Vertexهای Polygon قابل Drag/حذف هستند و نقاط میانی
// برای افزودن Vertex جدید نمایش داده می‌شوند.
const isEditing = ref(false);
const hasPolygon = ref(false);

function vertexIcon(): L.DivIcon {
  return L.divIcon({
    className: 'flight-area-vertex-icon',
    iconSize: [16, 16],
    html: '<div style="width:16px;height:16px;border-radius:50%;background:#ffffff;border:3px solid #1d4ed8;box-shadow:0 1px 3px rgba(0,0,0,.4);cursor:grab;"></div>',
  });
}

function clearVertexMarkers() {
  vertexMarkers.forEach((m) => m.remove());
  vertexMarkers = [];
}

function clearMidpointMarkers() {
  midpointMarkers.forEach((m) => m.remove());
  midpointMarkers = [];
}

function clearPolygon() {
  if (polygonLayer) {
    polygonLayer.remove();
    polygonLayer = null;
  }
  clearVertexMarkers();
  clearMidpointMarkers();
}

function geometryToLatLngs(geometry: GeoJsonPolygon | null): L.LatLng[] {
  if (!geometry || !geometry.coordinates?.[0]) return [];
  // GeoJSON از [lng, lat] استفاده می‌کند؛ Leaflet از [lat, lng]
  const ring = geometry.coordinates[0];
  // آخرین نقطه در GeoJSON معمولاً برابر اولین نقطه است (بستن Polygon)؛ برای نمایش حذف می‌شود
  const points = ring.slice(0, -1);
  return points.map(([lng, lat]) => L.latLng(lat, lng));
}

function latLngsToGeometry(latlngs: L.LatLng[]): GeoJsonPolygon | null {
  if (latlngs.length < 3) return null;
  const coordinates = latlngs.map((p) => [p.lng, p.lat]);
  coordinates.push(coordinates[0]); // بستن Polygon طبق استاندارد GeoJSON
  return { type: 'Polygon', coordinates: [coordinates] };
}

function emitCurrentGeometry() {
  emit('update:modelValue', latLngsToGeometry(drawnPoints));
}

// بازسازی کامل نمایش (Polygon + Vertex Markerها + نقاط میانی در حالت ویرایش)
function redrawPolygon(latlngs: L.LatLng[]) {
  if (!map) return;
  clearPolygon();
  hasPolygon.value = latlngs.length >= 3;

  if (latlngs.length === 0) return;

  polygonLayer = L.polygon(latlngs, {
    color: '#2563eb',
    fillColor: '#3b82f6',
    fillOpacity: 0.25,
    weight: 2,
  }).addTo(map);

  const canInteract = !props.readOnly && isEditing.value;

  latlngs.forEach((point, index) => {
    const marker = L.marker(point, {
      icon: vertexIcon(),
      draggable: canInteract,
      autoPan: true,
    }).addTo(map!);

    if (canInteract) {
      // Drag واقعی Vertex: با هر حرکت، مختصات همان نقطه در آرایه به‌روزرسانی و
      // Polygon زنده بازسازی می‌شود (نه فقط نمایش مجدد نهایی).
      marker.on('drag', (e) => {
        const newLatLng = (e.target as L.Marker).getLatLng();
        drawnPoints[index] = newLatLng;
        if (polygonLayer) {
          const current = polygonLayer.getLatLngs()[0] as L.LatLng[];
          current[index] = newLatLng;
          polygonLayer.setLatLngs(current);
        }
        updateMidpointsOnly();
      });

      marker.on('dragend', () => {
        emitCurrentGeometry();
      });

      // حذف Vertex با دابل‌کلیک (حداقل ۳ نقطه باید باقی بماند)
      marker.on('dblclick', (e) => {
        L.DomEvent.stopPropagation(e as unknown as L.LeafletEvent);
        if (drawnPoints.length <= 3) return;
        drawnPoints.splice(index, 1);
        redrawPolygon(drawnPoints);
        emitCurrentGeometry();
      });
    }

    vertexMarkers.push(marker);
  });

  if (canInteract) {
    drawMidpoints(latlngs);
  }
}

// فقط موقعیت نقاط میانی را بدون بازسازی کامل Vertexها به‌روز می‌کند (برای Drag روان‌تر)
function updateMidpointsOnly() {
  if (!isEditing.value || props.readOnly) return;
  drawMidpoints(drawnPoints);
}

// نقاط میانی روی هر یال Polygon: کلیک روی آن‌ها یک Vertex جدید در همان نقطه اضافه می‌کند.
function drawMidpoints(latlngs: L.LatLng[]) {
  clearMidpointMarkers();
  if (!map || latlngs.length < 3) return;

  const n = latlngs.length;
  for (let i = 0; i < n; i++) {
    const a = latlngs[i];
    const b = latlngs[(i + 1) % n];
    const mid = L.latLng((a.lat + b.lat) / 2, (a.lng + b.lng) / 2);

    const midMarker = L.circleMarker(mid, {
      radius: 5,
      color: '#16a34a',
      fillColor: '#ffffff',
      fillOpacity: 1,
      weight: 2,
    }).addTo(map);

    const insertAt = i + 1;
    midMarker.on('click', () => {
      drawnPoints.splice(insertAt, 0, mid);
      redrawPolygon(drawnPoints);
      emitCurrentGeometry();
    });

    midpointMarkers.push(midMarker);
  }
}

function handleMapClick(e: L.LeafletMouseEvent) {
  if (!isDrawing.value || props.readOnly) return;
  drawnPoints.push(e.latlng);
  redrawPolygon(drawnPoints);
}

function startDrawing() {
  if (props.readOnly) return;
  isEditing.value = false;
  drawnPoints = [];
  clearPolygon();
  isDrawing.value = true;
}

function finishDrawing() {
  isDrawing.value = false;
  if (drawnPoints.length < 3) {
    // محدوده نامعتبر (کمتر از ۳ نقطه) → پاک شود
    drawnPoints = [];
    clearPolygon();
    emit('update:modelValue', null);
    return;
  }
  redrawPolygon(drawnPoints);
  emitCurrentGeometry();
}

// شروع/پایان حالت ویرایش واقعی (Drag دادن Vertexها، افزودن/حذف نقطه)
function toggleEditing() {
  if (props.readOnly || !hasPolygon.value) return;
  isEditing.value = !isEditing.value;
  redrawPolygon(drawnPoints);
}

function clearAll() {
  drawnPoints = [];
  isDrawing.value = false;
  isEditing.value = false;
  clearPolygon();
  emit('update:modelValue', null);
}

onMounted(() => {
  if (!mapContainer.value) return;

  map = L.map(mapContainer.value).setView([props.centerLat, props.centerLng], 12);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors',
    maxZoom: 19,
  }).addTo(map);

  map.on('click', handleMapClick);

  const initial = geometryToLatLngs(props.modelValue);
  if (initial.length > 0) {
    drawnPoints = initial;
    redrawPolygon(initial);
    map.fitBounds(L.polygon(initial).getBounds(), { maxZoom: 15 });
  }
});

onBeforeUnmount(() => {
  map?.remove();
  map = null;
});

watch(
  () => props.modelValue,
  (newVal) => {
    // همگام‌سازی از بیرون (مثلاً وقتی داده از سرور بارگذاری می‌شود)
    const latlngs = geometryToLatLngs(newVal);
    const currentGeo = latLngsToGeometry(drawnPoints);
    if (JSON.stringify(currentGeo) !== JSON.stringify(newVal)) {
      drawnPoints = latlngs;
      isEditing.value = false;
      redrawPolygon(latlngs);
    }
  },
);
</script>

<template>
  <div>
    <div v-if="!readOnly" class="flex flex-wrap items-center gap-2 mb-3">
      <button
        type="button"
        @click="startDrawing"
        :disabled="isDrawing"
        class="text-sm px-3 py-1.5 rounded-lg bg-primary-600 hover:bg-primary-700 text-white disabled:opacity-50 transition"
      >
        {{ hasPolygon ? 'رسم مجدد محدوده' : 'شروع رسم محدوده' }}
      </button>

      <button
        v-if="isDrawing"
        type="button"
        @click="finishDrawing"
        class="text-sm px-3 py-1.5 rounded-lg bg-green-600 hover:bg-green-700 text-white transition"
      >
        پایان رسم
      </button>

      <button
        v-if="!isDrawing && hasPolygon"
        type="button"
        @click="toggleEditing"
        class="text-sm px-3 py-1.5 rounded-lg transition"
        :class="
          isEditing
            ? 'bg-amber-600 hover:bg-amber-700 text-white'
            : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
        "
      >
        {{ isEditing ? 'پایان ویرایش' : 'ویرایش محدوده' }}
      </button>

      <button
        type="button"
        @click="clearAll"
        class="text-sm px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 transition"
      >
        پاک کردن
      </button>

      <span v-if="isDrawing" class="text-xs text-gray-400">
        روی نقشه کلیک کنید تا نقاط محدوده اضافه شوند
      </span>
      <span v-else-if="isEditing" class="text-xs text-gray-400">
        نقاط آبی را Drag کنید؛ دابل‌کلیک روی نقطه = حذف؛ کلیک روی نقطه سبز میانی = افزودن نقطه جدید
      </span>
    </div>

    <div
      ref="mapContainer"
      class="w-full h-96 rounded-lg border border-gray-200"
      style="direction: ltr"
    ></div>
  </div>
</template>
