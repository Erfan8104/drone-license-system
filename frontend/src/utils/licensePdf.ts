import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import {
  ACTIVITY_TYPE_LABELS,
  type ActivityType,
  type LicenseApplication,
} from '@/types/application';

const ACTIVITY_PURPOSE: Record<ActivityType, string> = {
  AERIAL_PHOTOGRAPHY: 'تهیه عکس هوایی',
  AGRICULTURE: 'انجام عملیات کشاورزی هوایی',
  SURVEYING: 'نقشه‌برداری هوایی',
  INSPECTION: 'بازرسی هوایی',
  FILMING: 'تهیه فیلم هوایی',
  RECREATIONAL: 'پرواز تفریحی',
  OTHER: 'انجام عملیات هوایی',
};

const LICENSE_SUBJECT: Record<ActivityType, string> = {
  AERIAL_PHOTOGRAPHY: 'عکسبرداری هوایی',
  AGRICULTURE: 'کشاورزی هوایی',
  SURVEYING: 'نقشه‌برداری هوایی',
  INSPECTION: 'بازرسی هوایی',
  FILMING: 'فیلمبرداری هوایی',
  RECREATIONAL: 'پرواز تفریحی',
  OTHER: 'پرواز پهپاد',
};

function escapeHtml(text: string): string {
  return text.replace(/[&<>'"]/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;',
    };
    return entities[character];
  });
}

function toFaDigits(value: string): string {
  return value.replace(/\d/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)] ?? digit);
}

function display(value: unknown, fallback = 'ثبت نشده'): string {
  if (value === null || value === undefined || value === '') return fallback;
  return String(value);
}

function formatFaDate(value: string | null | undefined): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return toFaDigits(value);
  return date.toLocaleDateString('fa-IR');
}

function formatTime(value: string | null | undefined): string | null {
  if (!value) return null;
  return toFaDigits(value.slice(0, 5));
}

function haversineMeters(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const earthRadius = 6371000;
  const toRad = (degrees: number) => (degrees * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * earthRadius * Math.asin(Math.min(1, Math.sqrt(a)));
}

function extractPolygonRing(geometry: unknown): number[][] {
  if (!geometry || typeof geometry !== 'object') return [];
  const typed = geometry as { type?: string; coordinates?: unknown };
  if (typed.type !== 'Polygon' || !Array.isArray(typed.coordinates)) return [];
  const ring = typed.coordinates[0];
  return Array.isArray(ring) ? (ring as number[][]) : [];
}

function flightRadiusMeters(application: LicenseApplication): number | null {
  const ring = extractPolygonRing(application.flightArea?.geometry);
  const centerLat = application.flightArea?.centerLat;
  const centerLng = application.flightArea?.centerLng;

  if (ring.length >= 3 && typeof centerLat === 'number' && typeof centerLng === 'number') {
    const distances = ring
      .filter((point) => Array.isArray(point) && point.length >= 2)
      .map(([lng, lat]) => haversineMeters(centerLat, centerLng, lat, lng));
    if (distances.length) return Math.round(Math.max(...distances));
  }

  if (application.drone?.rangeKm) {
    return Math.round(application.drone.rangeKm * 1000);
  }

  return null;
}

function buildFlightDuration(application: LicenseApplication): string {
  const date = formatFaDate(application.flightDate);
  const from = formatTime(application.flightTimeFrom);
  const to = formatTime(application.flightTimeTo);

  if (date && from && to) return `پرواز در تاریخ ${date} از ساعت ${from} تا ${to}`;
  if (date) return `پرواز در تاریخ ${date}`;
  if (from && to) return `از ساعت ${from} تا ${to}`;
  return 'مطابق زمان درج‌شده در مجوز';
}

function buildFlightAreaText(application: LicenseApplication): string {
  const city = application.flightCity?.trim();
  const province = application.flightProvince?.trim();

  if (city && province) return `محدوده ${city} (شهرستان ${city} — استان ${province})`;
  if (city) return `محدوده ${city}`;
  if (province) return `محدوده استان ${province}`;
  return 'محدوده تعیین‌شده در سامانه';
}

function buildPilots(application: LicenseApplication): string {
  const profile = application.user?.applicantProfile;
  const applicantName = application.user?.fullName?.trim();
  const rows: string[] = [];

  if (applicantName) {
    rows.push(
      `${escapeHtml(applicantName)} کد ملی : ${escapeHtml(display(profile?.nationalId, '—'))} شماره تماس : ${escapeHtml(display(application.user?.phone, '—'))}`,
    );
  }

  for (const member of application.teamMembers ?? []) {
    const friend = member.friend;
    const name = `${friend.firstName} ${friend.lastName}`.trim();
    rows.push(
      `${escapeHtml(name)} کد ملی : ${escapeHtml(display(friend.nationalId, '—'))} شماره تماس : ${escapeHtml(display(friend.phone, '—'))}`,
    );
  }

  if (!rows.length) return '<p class="item">خلبانی برای این مجوز ثبت نشده است.</p>';
  return rows.map((row) => `<p class="item">${row}</p>`).join('');
}

function buildDrones(application: LicenseApplication): string {
  const drone = application.drone;
  if (!drone) return '<p class="item">پهپادی برای این مجوز ثبت نشده است.</p>';

  const plate = drone.registrationNumber || drone.serialNumber || drone.bodySerialNumber;
  const label = [drone.model, drone.manufacturer].filter(Boolean).join(' ');
  return `<p class="item">${escapeHtml(display(label, 'پهپاد'))} به شماره پلاک ${escapeHtml(display(plate, '—'))}</p>`;
}

export function buildLicenseDocument(application: LicenseApplication): HTMLDivElement {
  const root = document.createElement('div');
  root.dir = 'rtl';
  root.className = 'license-letter';

  const province = application.flightProvince?.trim() || 'مربوطه';
  const activity = application.activityType;
  const subject = activity ? LICENSE_SUBJECT[activity] : 'پرواز پهپاد';
  const purpose = activity ? ACTIVITY_PURPOSE[activity] : 'انجام عملیات هوایی';
  const activityLabel = activity ? ACTIVITY_TYPE_LABELS[activity] : 'عملیات هوایی';
  const organizationName = application.permitOrganizationName?.trim() || 'ارگان مرتبط با مجوز';
  const city = application.flightCity?.trim();
  const locationPhrase = city
    ? `در ${escapeHtml(city)} استان ${escapeHtml(province)}`
    : `در استان ${escapeHtml(province)}`;
  const radius = flightRadiusMeters(application);
  const altitude = application.maxAltitudeM;

  root.innerHTML = `
    <style>
      .license-letter {
        width: 794px;
        min-height: 1123px;
        box-sizing: border-box;
        padding: 78px 86px 64px;
        color: #111;
        background: #fff;
        font-family: Vazirmatn, Tahoma, Arial, sans-serif;
        font-size: 16.5px;
        line-height: 2.15;
        position: relative;
      }
      .license-letter * { box-sizing: border-box; }
      .crop {
        position: absolute;
        width: 18px;
        height: 18px;
        border: 1.4px solid #9aa3ad;
      }
      .crop.tl { top: 18px; right: 18px; border-bottom: 0; border-left: 0; }
      .crop.tr { top: 18px; left: 18px; border-bottom: 0; border-right: 0; }
      .crop.bl { bottom: 18px; right: 18px; border-top: 0; border-left: 0; }
      .crop.br { bottom: 18px; left: 18px; border-top: 0; border-right: 0; }
      .basmala {
        text-align: center;
        font-size: 18px;
        margin: 0 0 36px;
      }
      .recipient, .subject {
        margin: 0;
        text-align: center;
      }
      .greet {
        margin: 42px 0 28px;
        text-align: center;
      }
      .body {
        margin: 0 0 22px;
        text-align: justify;
        text-justify: inter-word;
      }
      .section-title,
      .spec,
      .item,
      .group-title {
        margin: 0;
        text-align: center;
      }
      .section-title {
        margin: 22px 0 10px;
        font-weight: 700;
      }
      .group-title {
        margin: 32px 0 10px;
        font-weight: 700;
      }
    </style>
    <div class="crop tl"></div>
    <div class="crop tr"></div>
    <div class="crop bl"></div>
    <div class="crop br"></div>
    <p class="basmala">بسمه تعالی</p>
    <p class="recipient">مدیرکل محترم امنیتی و انتظامی استانداری ${escapeHtml(province)}</p>
    <p class="subject">موضوع درخواست مجوز ${escapeHtml(subject)}</p>
    <p class="greet">با سلام؛</p>
    <p class="body">
      احتراماً پیرو درخواست صادره از سوی ${escapeHtml(organizationName)} مبنی بر ${escapeHtml(purpose)}
      ${locationPhrase} بدینوسیله درخواست می‌گردد نسبت به صدور مجوز ${escapeHtml(activityLabel)}
      با مشخصات زیر اقدام لازم را مبذول فرمایید.
    </p>
    <p class="section-title">مشخصات مجوز:</p>
    <p class="spec">محدوده پرواز: ${escapeHtml(buildFlightAreaText(application))}</p>
    <p class="spec">زمان پرواز: ${escapeHtml(buildFlightDuration(application))}</p>
    <p class="spec">شعاع پرواز: ${radius ? `${toFaDigits(String(radius))} متر` : 'ثبت نشده'}</p>
    <p class="spec">ارتفاع پرواز: ${altitude ? `حداکثر ${toFaDigits(String(altitude))} متر` : 'ثبت نشده'}</p>
    <p class="group-title">خلبان :</p>
    ${buildPilots(application)}
    <p class="group-title">پهپاد :</p>
    ${buildDrones(application)}
  `;

  return root;
}

export async function downloadLicensePdf(application: LicenseApplication): Promise<void> {
  const root = buildLicenseDocument(application);
  root.style.position = 'fixed';
  root.style.left = '-10000px';
  root.style.top = '0';
  document.body.appendChild(root);

  try {
    await document.fonts?.ready;
    const canvas = await html2canvas(root, { scale: 2, useCORS: true, backgroundColor: '#ffffff' });
    const pdf = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4' });
    const pageWidth = 210;
    const pageHeight = 297;
    const pageHeightPixels = Math.floor(canvas.width * (pageHeight / pageWidth));

    for (let offset = 0; offset < canvas.height; offset += pageHeightPixels) {
      const slice = document.createElement('canvas');
      slice.width = canvas.width;
      slice.height = Math.min(pageHeightPixels, canvas.height - offset);
      slice
        .getContext('2d')
        ?.drawImage(
          canvas,
          0,
          offset,
          canvas.width,
          slice.height,
          0,
          0,
          canvas.width,
          slice.height,
        );
      if (offset > 0) pdf.addPage();
      pdf.addImage(
        slice.toDataURL('image/jpeg', 0.95),
        'JPEG',
        0,
        0,
        pageWidth,
        (slice.height / canvas.width) * pageWidth,
      );
    }

    pdf.save(`license-${application.id}.pdf`);
  } finally {
    root.remove();
  }
}
