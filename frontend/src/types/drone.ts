export type DroneVerificationStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';

export type DroneType =
  | 'QUADCOPTER_RECREATIONAL'
  | 'QUADCOPTER_COMMERCIAL'
  | 'FIXED_WING'
  | 'HELICOPTER'
  | 'VTOL'
  | 'OTHER';

export type DroneImageType = 'SERIAL_LABEL' | 'PROPELLER' | 'OVERALL';

export interface DroneImage {
  id: string;
  droneId: string;
  type: DroneImageType;
  url: string;
  createdAt: string;
}

export interface Drone {
  id: string;
  ownerId: string;
  droneType: DroneType;
  model: string;
  serialNumber: string;
  bodySerialNumber: string;
  controllerSerialNumber: string;
  registrationNumber: string | null;
  manufacturer: string;
  weightKg: number;
  maxAltitudeM: number;
  rangeKm: number | null;
  verificationStatus: DroneVerificationStatus;
  images: DroneImage[];
  createdAt: string;
  updatedAt: string;
}

export const DRONE_TYPE_LABELS: Record<DroneType, string> = {
  QUADCOPTER_RECREATIONAL: 'کوادکوپتر تفریحی',
  QUADCOPTER_COMMERCIAL: 'کوادکوپتر تجاری',
  FIXED_WING: 'بال‌ثابت',
  HELICOPTER: 'هلیکوپتر',
  VTOL: 'برخاست و فرود عمودی (VTOL)',
  OTHER: 'سایر',
};

export interface ApplicantProfile {
  id: string;
  userId: string;
  nationalId: string | null;
  address: string | null;
  city: string | null;
  postalCode: string | null;
}
