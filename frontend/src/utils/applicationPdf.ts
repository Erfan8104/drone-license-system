import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { APPLICATION_STATUS_LABELS, type LicenseApplication } from '@/types/application';
import { DRONE_TYPE_LABELS } from '@/types/drone';
import { resolveAssetUrl } from '@/services/drones.service';

const labels = {
  activityType: {
    AERIAL_PHOTOGRAPHY: 'عکاسی هوایی',
    AGRICULTURE: 'کشاورزی',
    SURVEYING: 'نقشه‌برداری',
    INSPECTION: 'بازرسی',
    FILMING: 'فیلم‌برداری',
    RECREATIONAL: 'تفریحی',
    OTHER: 'سایر',
  },
  imageType: {
    SERIAL_LABEL: 'برچسب سریال',
    PROPELLER: 'ملخ',
    OVERALL: 'نمای کلی',
    NATIONAL_ID_CARD: 'کارت ملی',
    LICENSE: 'مجوز',
  },
};

function value(value: unknown): string {
  return value === null || value === undefined || value === '' ? 'ثبت نشده' : String(value);
}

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

function row(label: string, fieldValue: unknown): string {
  return `<div class="row"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value(fieldValue))}</strong></div>`;
}

function imageCard(url: string, label: string): string {
  return `<figure class="image-card"><img crossorigin="anonymous" src="${escapeHtml(resolveAssetUrl(url))}" alt="${escapeHtml(label)}" /><figcaption>${escapeHtml(label)}</figcaption></figure>`;
}

function isPdf(url: string): boolean {
  return /\.pdf(?:$|[?#])/i.test(url);
}

function permitDocumentMarkup(application: LicenseApplication): string {
  if (!application.permitDocumentUrl) {
    return '<p class="muted">مدرک درخواست مجوز یا قرارداد ثبت نشده است.</p>';
  }

  const documentUrl = resolveAssetUrl(application.permitDocumentUrl);
  const documentLink = `<a class="document-link" href="${escapeHtml(documentUrl)}">مشاهده فایل مدرک</a>`;

  if (isPdf(application.permitDocumentUrl)) {
    return `${row('فایل مدرک', 'فایل PDF بارگذاری شده')} ${documentLink}`;
  }

  return `<div class="images">${imageCard(application.permitDocumentUrl, 'تصویر درخواست مجوز یا قرارداد')}</div>`;
}

function documentMarkup(url: string | null | undefined, label: string): string {
  if (!url) return `<p class="muted">${escapeHtml(label)} ثبت نشده است.</p>`;
  const documentUrl = resolveAssetUrl(url);
  if (isPdf(url)) {
    return `${row(label, 'فایل PDF بارگذاری شده')}<a class="document-link" href="${escapeHtml(documentUrl)}">مشاهده فایل</a>`;
  }
  return `<div class="images">${imageCard(url, label)}</div>`;
}

function buildDocument(application: LicenseApplication): HTMLDivElement {
  const root = document.createElement('div');
  root.dir = 'rtl';
  root.className = 'application-pdf';

  const drone = application.drone;
  const profile = application.user?.applicantProfile;
  const teamMembers = application.teamMembers ?? [];
  const droneImages = drone?.images ?? [];
  const activityLabel = application.activityType
    ? (labels.activityType[application.activityType] ?? application.activityType)
    : undefined;
  const statusLabel = APPLICATION_STATUS_LABELS[application.status] ?? application.status;
  const geometry = application.flightArea?.geometry;
  const coordinates =
    geometry && typeof geometry === 'object' && 'coordinates' in geometry
      ? JSON.stringify((geometry as { coordinates: unknown }).coordinates)
      : undefined;

  root.innerHTML = `
    <style>
      .application-pdf { width: 794px; box-sizing: border-box; padding: 42px; color: #172033; background: #fff; font-family: Tahoma, Arial, sans-serif; font-size: 14px; line-height: 1.8; }
      .application-pdf * { box-sizing: border-box; }
      .header { border-bottom: 3px solid #1769aa; padding-bottom: 18px; margin-bottom: 22px; }
      h1 { margin: 0; color: #0d4f7d; font-size: 25px; } h2 { margin: 24px 0 10px; color: #0d4f7d; font-size: 18px; border-bottom: 1px solid #d9e3ec; padding-bottom: 5px; }
      .muted { color: #687789; font-size: 12px; } .section { page-break-inside: avoid; }
      .row { display: flex; gap: 18px; border-bottom: 1px solid #edf0f3; padding: 6px 0; }
      .row span { width: 35%; color: #637083; } .row strong { flex: 1; font-weight: 500; }
      .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 7px 24px; }
      .images { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 10px; }
      .image-card { width: 208px; margin: 0; border: 1px solid #dce3ea; padding: 7px; text-align: center; page-break-inside: avoid; }
      .image-card img { display: block; width: 192px; height: 130px; object-fit: contain; background: #f5f7f9; }
      figcaption { color: #637083; font-size: 11px; margin-top: 3px; }
      .document-link { display: inline-block; margin-top: 8px; color: #1769aa; font-size: 12px; text-decoration: underline; }
      .team { border: 1px solid #dce3ea; padding: 12px; margin-top: 12px; page-break-inside: avoid; }
      .team h3 { margin: 0 0 5px; color: #0d4f7d; font-size: 15px; }
      .footer { margin-top: 28px; color: #8793a0; font-size: 11px; text-align: center; }
    </style>
    <div class="header"><h1>فرم درخواست مجوز پرواز پهپاد</h1><div class="muted">شناسه درخواست: ${escapeHtml(application.id)} | تاریخ ایجاد: ${escapeHtml(new Date(application.createdAt).toLocaleDateString('fa-IR'))}</div></div>
    <section class="section"><h2>اطلاعات درخواست</h2><div class="grid">
      ${row('وضعیت', statusLabel)}${row('نوع فعالیت', activityLabel)}${row('تاریخ پرواز', application.flightDate)}${row('زمان شروع', application.flightTimeFrom)}${row('زمان پایان', application.flightTimeTo)}${row('حداکثر ارتفاع (متر)', application.maxAltitudeM)}${row('استان عملیات', application.flightProvince)}${row('شهر عملیات', application.flightCity)}
    </div>${row('توضیحات', application.description)}</section>
    <section class="section"><h2>اطلاعات متقاضی</h2><div class="grid">
      ${row('نام و نام خانوادگی', application.user?.fullName)}${row('ایمیل', application.user?.email)}${row('تلفن', application.user?.phone)}${row('کد ملی', profile?.nationalId)}${row('شهر محل سکونت', profile?.city ?? application.applicantCity)}${row('کد پستی', profile?.postalCode ?? application.applicantPostalCode)}
    </div>${row('آدرس', profile?.address ?? application.applicantAddress)}</section>
    <section class="section"><h2>مشخصات پهپاد</h2><div class="grid">
      ${row('مدل', drone?.model)}${row('سازنده', drone?.manufacturer)}${row('نوع پهپاد', drone?.droneType ? DRONE_TYPE_LABELS[drone.droneType] : undefined)}${row('شماره سریال اصلی', drone?.serialNumber)}${row('شماره سریال بدنه', drone?.bodySerialNumber)}${row('شماره سریال کنترلر', drone?.controllerSerialNumber)}${row('شماره ثبت', drone?.registrationNumber)}${row('وزن (کیلوگرم)', drone?.weightKg)}${row('حداکثر ارتفاع پهپاد', drone?.maxAltitudeM)}${row('برد (کیلومتر)', drone?.rangeKm)}
    </div>${droneImages.length ? `<div class="images">${droneImages.map((image) => imageCard(image.url, labels.imageType[image.type] ?? image.type)).join('')}</div>` : '<p class="muted">تصویری برای پهپاد ثبت نشده است.</p>'}</section>
    <section class="section"><h2>هم‌تیمی‌ها</h2>${teamMembers.length ? teamMembers.map(({ friend }) => `<div class="team"><h3>${escapeHtml(`${friend.firstName} ${friend.lastName}`)}</h3><div class="grid">${row('کد ملی', friend.nationalId)}${row('تلفن', friend.phone)}${row('تاریخ تولد', friend.birthDate)}${row('آدرس', friend.address)}</div>${friend.images?.length ? `<div class="images">${friend.images.map((image) => imageCard(image.url, labels.imageType[image.type] ?? image.type)).join('')}</div>` : '<p class="muted">تصویری برای این هم‌تیمی ثبت نشده است.</p>'}</div>`).join('') : '<p class="muted">هم‌تیمی‌ای برای این درخواست ثبت نشده است.</p>'}</section>
    <section class="section"><h2>محدوده پرواز</h2>${application.flightArea ? `<div class="grid">${row('عرض جغرافیایی مرکز', application.flightArea.centerLat)}${row('طول جغرافیایی مرکز', application.flightArea.centerLng)}${row('مختصات محدوده', coordinates)}</div>` : '<p class="muted">محدوده پرواز ثبت نشده است.</p>'}</section>
    <section class="section"><h2>مدرک درخواست مجوز یا قرارداد</h2>${row('نام ارگان مرتبط با مجوز', application.permitOrganizationName)}${permitDocumentMarkup(application)}</section>
    <section class="section"><h2>سایر مدارک بارگذاری‌شده</h2>${documentMarkup(application.nationalCardDocumentUrl, 'تصویر کارت ملی')}${documentMarkup(application.activityLicenseDocumentUrl, 'گواهینامه خلبان')}</section>
    <div class="footer">این فایل از سامانه صدور مجوز پرواز پهپاد تولید شده است.</div>
  `;

  return root;
}

function waitForImages(root: HTMLElement): Promise<void[]> {
  return Promise.all(
    Array.from(root.querySelectorAll('img')).map(
      (image) =>
        new Promise<void>((resolve) => {
          if (image.complete) {
            resolve();
            return;
          }
          image.onload = () => resolve();
          image.onerror = () => {
            image.style.display = 'none';
            resolve();
          };
        }),
    ),
  );
}

export async function downloadApplicationPdf(application: LicenseApplication): Promise<void> {
  const root = buildDocument(application);
  root.style.position = 'fixed';
  root.style.left = '-10000px';
  root.style.top = '0';
  document.body.appendChild(root);

  try {
    await document.fonts?.ready;
    await waitForImages(root);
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
        slice.toDataURL('image/jpeg', 0.92),
        'JPEG',
        0,
        0,
        pageWidth,
        (slice.height / canvas.width) * pageWidth,
      );
    }

    pdf.save(`application-${application.id}.pdf`);
  } finally {
    root.remove();
  }
}
