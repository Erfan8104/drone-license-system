<script setup lang="ts">
// این Component بین Flight Area (Phase 5) و Company Service Area (Phase 5.5) به‌صورت
// مشترک استفاده می‌شود — یک Map Component واحد، بدون Duplicate.
import type { GeoJsonPolygon } from '@/types/flightArea';
import { kml } from '@tmcw/togeojson';
import JSZip from 'jszip';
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

// isFinished = محدوده بسته و نهایی شده (چه با رسم، چه با Import، چه از قبل ذخیره شده بوده)
const isFinished = ref(false);
// isEditing فقط روی یک محدودهٔ finished معنی داره (Drag/حذف/افزودن نقطه)
const isEditing = ref(false);
const pointCount = ref(0);
const areaLabel = ref('');

// --- Import از فایل KML/KMZ ---
const fileInputRef = ref<HTMLInputElement | null>(null);
const isImportingFile = ref(false);
const importError = ref('');

// --- تشخیص Single-click در مقابل Double-click ---
const DBLCLICK_DELAY = 250;
let clickTimer: ReturnType<typeof setTimeout> | null = null;

function clearPendingClick() {
  if (clickTimer) {
    clearTimeout(clickTimer);
    clickTimer = null;
  }
}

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

/* ---------------------------------------------------------------------- */
/* محاسبه مساحت (تقریب Equirectangular حول عرض جغرافیایی میانگین)         */
/* ---------------------------------------------------------------------- */

const EARTH_RADIUS_M = 6378137;
const KM2_THRESHOLD_M2 = 1_000_000; // ۱ کیلومتر مربع

function computeAreaM2(latlngs: L.LatLng[]): number {
  if (latlngs.length < 3) return 0;

  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const avgLatRad = toRad(latlngs.reduce((sum, p) => sum + p.lat, 0) / latlngs.length);

  const points = latlngs.map((p) => ({
    x: EARTH_RADIUS_M * toRad(p.lng) * Math.cos(avgLatRad),
    y: EARTH_RADIUS_M * toRad(p.lat),
  }));

  let area = 0;
  for (let i = 0; i < points.length; i++) {
    const j = (i + 1) % points.length;
    area += points[i].x * points[j].y - points[j].x * points[i].y;
  }

  return Math.abs(area / 2);
}

function formatArea(areaM2: number): string {
  if (areaM2 >= KM2_THRESHOLD_M2) {
    return `${(areaM2 / 1_000_000).toLocaleString('fa-IR', { maximumFractionDigits: 2 })} کیلومتر مربع`;
  }
  return `${Math.round(areaM2).toLocaleString('fa-IR')} متر مربع`;
}

function updateAreaLabel(latlngs: L.LatLng[]) {
  if (latlngs.length < 3) {
    areaLabel.value = '';
    return;
  }
  areaLabel.value = formatArea(computeAreaM2(latlngs));
}

// بازسازی کامل نمایش (Polygon + Vertex Markerها + نقاط میانی در حالت ویرایش)
function redrawPolygon(latlngs: L.LatLng[]) {
  if (!map) return;
  clearPolygon();
  pointCount.value = latlngs.length;
  updateAreaLabel(latlngs);

  if (latlngs.length === 0) return;

  // با ۲ نقطه فقط یک خط، با ۳+ نقطه یک Polygon (پیش‌نمایش زنده، دقیقاً مثل Google Earth)
  if (latlngs.length === 1) {
    const marker = L.marker(latlngs[0], { icon: vertexIcon(), draggable: false }).addTo(map);
    vertexMarkers.push(marker);
    return;
  }

  if (latlngs.length === 2) {
    polygonLayer = null;
    const line = L.polyline(latlngs, { color: '#2563eb', weight: 2, dashArray: '6 6' }).addTo(map);
    // از polygonLayer به‌عنوان مرجع نگه‌داری نمی‌کنیم چون Polyline است؛ فقط برای Cleanup در clearPolygon
    // آن را به‌صورت جدا نگه می‌داریم:
    (line as unknown as { _isTempLine?: boolean })._isTempLine = true;
    midpointMarkers.push(line as unknown as L.CircleMarker); // برای پاک شدن در clearMidpointMarkers استفاده مجدد می‌شود
    latlngs.forEach((point) => {
      const marker = L.marker(point, { icon: vertexIcon(), draggable: false }).addTo(map!);
      vertexMarkers.push(marker);
    });
    return;
  }

  const canInteract = !props.readOnly && isFinished.value && isEditing.value;

  polygonLayer = L.polygon(latlngs, {
    color: '#2563eb',
    fillColor: '#3b82f6',
    fillOpacity: 0.25,
    weight: 2,
  }).addTo(map);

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
        updateAreaLabel(drawnPoints);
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
  if (!isFinished.value || !isEditing.value || props.readOnly) return;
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

/* ---------------------------------------------------------------------- */
/* رسم مشابه Google Earth — بدون نیاز به دکمه «شروع رسم»                 */
/* ---------------------------------------------------------------------- */

function canPlacePoints(): boolean {
  return !props.readOnly && !isFinished.value;
}

function addPoint(latlng: L.LatLng) {
  drawnPoints.push(latlng);
  redrawPolygon(drawnPoints);
}

// کلیک تکی: با کمی تاخیر اعمال می‌شود تا اگر ادامه‌اش دابل‌کلیک بود، دو نقطه تکراری اضافه نشود
function handleMapClick(e: L.LeafletMouseEvent) {
  if (!canPlacePoints()) return;
  if (clickTimer) return; // این کلیک بخشی از یک دابل‌کلیک است

  clickTimer = setTimeout(() => {
    clickTimer = null;
    addPoint(e.latlng);
  }, DBLCLICK_DELAY);
}

// دابل‌کلیک = افزودن آخرین نقطه + بستن محدوده (اگر حداقل ۳ نقطه شد)
function handleMapDoubleClick(e: L.LeafletMouseEvent) {
  if (!canPlacePoints()) return;

  clearPendingClick();
  drawnPoints.push(e.latlng);
  redrawPolygon(drawnPoints);

  if (drawnPoints.length >= 3) {
    finishDrawing();
  }
}

// دکمه «پایان رسم» — جایگزین دابل‌کلیک برای کسانی که راحت‌تر با دکمه‌اند
function finishDrawing() {
  if (drawnPoints.length < 3) return;
  clearPendingClick();
  isFinished.value = true;
  redrawPolygon(drawnPoints);
  emitCurrentGeometry();
}

// شروع/پایان حالت ویرایش واقعی روی یک محدودهٔ finished (Drag، افزودن/حذف نقطه)
function toggleEditing() {
  if (props.readOnly || !isFinished.value) return;
  isEditing.value = !isEditing.value;
  redrawPolygon(drawnPoints);
}

// پاک کردن کامل — نقشه دوباره برای کلیک/رسم آماده می‌شود (بدون نیاز به هیچ دکمه‌ای)
function clearAll() {
  clearPendingClick();
  drawnPoints = [];
  isFinished.value = false;
  isEditing.value = false;
  importError.value = '';
  clearPolygon();
  pointCount.value = 0;
  areaLabel.value = '';
  emit('update:modelValue', null);
}

/* ---------------------------------------------------------------------- */
/* Import از فایل KML / KMZ                                               */
/* ---------------------------------------------------------------------- */

function triggerFileImport() {
  if (props.readOnly || isImportingFile.value) return;
  importError.value = '';
  fileInputRef.value?.click();
}

async function handleFileImport(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0] ?? null;
  input.value = ''; // اجازه بده همان فایل دوباره هم قابل انتخاب باشد

  if (!file) return;

  const lowerName = file.name.toLowerCase();
  if (!lowerName.endsWith('.kml') && !lowerName.endsWith('.kmz')) {
    importError.value = 'فقط فایل با فرمت KML یا KMZ قابل قبول است.';
    return;
  }

  importError.value = '';
  isImportingFile.value = true;

  try {
    const kmlText = await extractKmlText(file);
    const ring = parseKmlToRing(kmlText);

    if (!ring) {
      importError.value = 'هیچ محدوده (Polygon) معتبری در این فایل پیدا نشد.';
      return;
    }

    applyImportedRing(ring);
  } catch (err) {
    console.error('KML/KMZ import failed:', err);
    importError.value = 'خواندن یا پردازش فایل با خطا مواجه شد. فرمت فایل را بررسی کنید.';
  } finally {
    isImportingFile.value = false;
  }
}

async function extractKmlText(file: File): Promise<string> {
  const isKmz = file.name.toLowerCase().endsWith('.kmz');

  if (!isKmz) {
    return file.text();
  }

  const zip = await JSZip.loadAsync(file);
  const kmlFileName = Object.keys(zip.files).find((name) => name.toLowerCase().endsWith('.kml'));

  if (!kmlFileName) {
    throw new Error('KML file not found inside KMZ archive');
  }

  return zip.files[kmlFileName].async('string');
}

function parseKmlToRing(kmlText: string): number[][] | null {
  const xmlDoc = new DOMParser().parseFromString(kmlText, 'text/xml');

  if (xmlDoc.querySelector('parsererror')) {
    throw new Error('Invalid XML in KML file');
  }

  const featureCollection = kml(xmlDoc) as {
    features: Array<{ geometry?: { type: string; coordinates: unknown } }>;
  };

  for (const feature of featureCollection.features ?? []) {
    const geometry = feature.geometry;
    if (!geometry) continue;

    if (geometry.type === 'Polygon') {
      const ring = (geometry.coordinates as number[][][])?.[0];
      if (ring && ring.length >= 3) return ring;
    }

    if (geometry.type === 'MultiPolygon') {
      const ring = (geometry.coordinates as number[][][][])?.[0]?.[0];
      if (ring && ring.length >= 3) return ring;
    }
  }

  return null;
}

function applyImportedRing(ring: number[][]) {
  const points = ring.map(([lng, lat]) => L.latLng(lat, lng));

  if (points.length > 1 && points[0].equals(points[points.length - 1])) {
    points.pop();
  }

  if (points.length < 3) {
    importError.value = 'محدوده استخراج‌شده از فایل حداقل باید سه نقطه معتبر داشته باشد.';
    return;
  }

  clearPendingClick();
  drawnPoints = points;
  isFinished.value = true;
  isEditing.value = false;
  redrawPolygon(drawnPoints);
  emitCurrentGeometry();

  if (map) {
    map.fitBounds(L.polygon(points).getBounds(), { maxZoom: 15 });
  }
}

onMounted(() => {
  if (!mapContainer.value) return;

  map = L.map(mapContainer.value).setView([props.centerLat, props.centerLng], 12);

  // چون از دابل‌کلیک برای «بستن محدوده» استفاده می‌کنیم، زوم پیش‌فرض دابل‌کلیک لیفلت غیرفعال می‌شود
  map.doubleClickZoom.disable();

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors',
    maxZoom: 19,
  }).addTo(map);

  map.on('click', handleMapClick);
  map.on('dblclick', handleMapDoubleClick);

  const initial = geometryToLatLngs(props.modelValue);
  if (initial.length > 0) {
    drawnPoints = initial;
    isFinished.value = true;
    redrawPolygon(initial);
    map.fitBounds(L.polygon(initial).getBounds(), { maxZoom: 15 });
  }
});

onBeforeUnmount(() => {
  clearPendingClick();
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
      isFinished.value = latlngs.length >= 3;
      isEditing.value = false;
      redrawPolygon(latlngs);
    }
  },
);
</script>

<template>
  <div>
    <div v-if="!readOnly" class="flex flex-wrap items-center gap-2 mb-2">
      <button
        v-if="!isFinished && pointCount >= 3"
        type="button"
        @click="finishDrawing"
        class="text-sm px-3 py-1.5 rounded-lg bg-green-600 hover:bg-green-700 text-white transition"
      >
        پایان رسم
      </button>

      <button
        v-if="isFinished"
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
        @click="triggerFileImport"
        :disabled="isImportingFile"
        class="text-sm px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 disabled:opacity-50 transition"
      >
        {{ isImportingFile ? 'در حال بارگذاری فایل...' : 'بارگذاری فایل KML/KMZ' }}
      </button>

      <input
        ref="fileInputRef"
        type="file"
        accept=".kml,.kmz"
        class="hidden"
        @change="handleFileImport"
      />

      <button
        v-if="pointCount > 0"
        type="button"
        @click="clearAll"
        class="text-sm px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 transition"
      >
        پاک کردن
      </button>

      <span v-if="areaLabel" class="text-xs font-semibold text-gray-600">
        مساحت محدوده: {{ areaLabel }}
      </span>

      <span v-if="!isFinished && pointCount === 0" class="text-xs text-gray-400">
        برای شروع رسم محدوده، روی نقشه کلیک کنید
      </span>
      <span v-else-if="!isFinished" class="text-xs text-gray-400">
        روی نقشه کلیک کنید تا نقطه اضافه شود؛ برای پایان، دابل‌کلیک کنید یا «پایان رسم» را بزنید
      </span>
      <span v-else-if="isEditing" class="text-xs text-gray-400">
        نقاط آبی را Drag کنید؛ دابل‌کلیک روی نقطه = حذف؛ کلیک روی نقطه سبز میانی = افزودن نقطه جدید
      </span>
    </div>

    <p v-if="importError" class="mb-2 text-xs font-medium text-red-600">
      {{ importError }}
    </p>

    <div
      ref="mapContainer"
      class="w-full h-96 rounded-lg border border-gray-200"
      style="direction: ltr"
    ></div>
  </div>
</template>
