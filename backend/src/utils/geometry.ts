// Phase 5.5 — اعتبارسنجی مشترک Polygon (برای FlightArea و CompanyServiceArea)
// این ولیدیشن‌ها هم روی Frontend و هم روی Backend اجرا می‌شوند؛ Backend مرجع نهایی است.

export interface GeoJsonPolygon {
  type: string;
  coordinates: number[][][];
}

export type PolygonIssue =
  | 'NOT_POLYGON'
  | 'EMPTY'
  | 'TOO_FEW_POINTS'
  | 'INVALID_COORDINATE'
  | 'OUT_OF_RANGE'
  | 'NOT_CLOSED'
  | 'SELF_INTERSECTING';

export function isStructurallyValidPolygon(geometry: unknown): geometry is GeoJsonPolygon {
  if (typeof geometry !== 'object' || geometry === null) return false;
  const g = geometry as Record<string, unknown>;
  return g.type === 'Polygon' && Array.isArray(g.coordinates);
}

// بررسی کامل Polygon و بازگرداندن اولین مشکل پیدا‌شده (یا null اگر معتبر بود)
export function validatePolygon(geometry: unknown): PolygonIssue | null {
  if (!isStructurallyValidPolygon(geometry)) return 'NOT_POLYGON';

  const rings = geometry.coordinates;
  if (!Array.isArray(rings) || rings.length === 0) return 'EMPTY';

  const ring = rings[0];
  if (!Array.isArray(ring) || ring.length === 0) return 'EMPTY';

  // حداقل ۳ نقطه منحصربه‌فرد + نقطه بسته‌کننده = حداقل ۴ نقطه در آرایه
  if (ring.length < 4) return 'TOO_FEW_POINTS';

  for (const point of ring) {
    if (
      !Array.isArray(point) ||
      point.length < 2 ||
      typeof point[0] !== 'number' ||
      typeof point[1] !== 'number' ||
      Number.isNaN(point[0]) ||
      Number.isNaN(point[1])
    ) {
      return 'INVALID_COORDINATE';
    }
    const [lng, lat] = point;
    if (lng < -180 || lng > 180 || lat < -90 || lat > 90) {
      return 'OUT_OF_RANGE';
    }
  }

  const first = ring[0];
  const last = ring[ring.length - 1];
  if (first[0] !== last[0] || first[1] !== last[1]) {
    return 'NOT_CLOSED';
  }

  // نقاط واقعی (بدون نقطه تکراری بسته‌کننده) باید حداقل ۳ تا باشند
  const uniquePoints = ring.slice(0, -1);
  if (uniquePoints.length < 3) return 'TOO_FEW_POINTS';

  if (hasSelfIntersection(uniquePoints)) return 'SELF_INTERSECTING';

  return null;
}

export const POLYGON_ISSUE_MESSAGES: Record<PolygonIssue, string> = {
  NOT_POLYGON: 'محدوده باید از نوع Polygon باشد.',
  EMPTY: 'محدوده نمی‌تواند خالی باشد.',
  TOO_FEW_POINTS: 'محدوده باید حداقل ۳ نقطه داشته باشد.',
  INVALID_COORDINATE: 'مختصات وارد شده معتبر نیست.',
  OUT_OF_RANGE: 'طول جغرافیایی باید بین ۱۸۰- تا ۱۸۰ و عرض جغرافیایی باید بین ۹۰- تا ۹۰ باشد.',
  NOT_CLOSED: 'محدوده باید بسته (Closed) باشد؛ نقطه اول و آخر باید یکسان باشند.',
  SELF_INTERSECTING: 'محدوده رسم‌شده خودتقاطع (Self-Intersecting) است.',
};

// بررسی تقاطع دو پاره‌خط [p1,p2] و [p3,p4] (الگوریتم استاندارد Orientation/On-Segment)
function orientation(p: number[], q: number[], r: number[]): number {
  const val = (q[1] - p[1]) * (r[0] - q[0]) - (q[0] - p[0]) * (r[1] - q[1]);
  if (Math.abs(val) < 1e-12) return 0;
  return val > 0 ? 1 : 2;
}

function onSegment(p: number[], q: number[], r: number[]): boolean {
  return (
    q[0] <= Math.max(p[0], r[0]) &&
    q[0] >= Math.min(p[0], r[0]) &&
    q[1] <= Math.max(p[1], r[1]) &&
    q[1] >= Math.min(p[1], r[1])
  );
}

function segmentsIntersect(p1: number[], p2: number[], p3: number[], p4: number[]): boolean {
  const o1 = orientation(p1, p2, p3);
  const o2 = orientation(p1, p2, p4);
  const o3 = orientation(p3, p4, p1);
  const o4 = orientation(p3, p4, p2);

  if (o1 !== o2 && o3 !== o4) return true;

  if (o1 === 0 && onSegment(p1, p3, p2)) return true;
  if (o2 === 0 && onSegment(p1, p4, p2)) return true;
  if (o3 === 0 && onSegment(p3, p1, p4)) return true;
  if (o4 === 0 && onSegment(p3, p2, p4)) return true;

  return false;
}

// بررسی خودتقاطعی یک Polygon ساده (بدون سوراخ) با مقایسه یال‌های غیرمجاور
function hasSelfIntersection(points: number[][]): boolean {
  const n = points.length;
  if (n < 4) return false;

  for (let i = 0; i < n; i++) {
    const a1 = points[i];
    const a2 = points[(i + 1) % n];

    for (let j = i + 1; j < n; j++) {
      // یال‌های مجاور (که در یک رأس مشترک هستند) را رد کن
      if (i === j) continue;
      const isAdjacent = j === (i + 1) % n || i === (j + 1) % n;
      if (isAdjacent) continue;

      const b1 = points[j];
      const b2 = points[(j + 1) % n];

      if (segmentsIntersect(a1, a2, b1, b2)) return true;
    }
  }

  return false;
}
