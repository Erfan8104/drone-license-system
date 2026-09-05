export type DroneVerificationStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';

export interface Drone {
  id: string;
  ownerId: string;
  model: string;
  serialNumber: string;
  manufacturer: string;
  weightKg: number;
  maxAltitudeM: number;
  verificationStatus: DroneVerificationStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ApplicantProfile {
  id: string;
  userId: string;
  nationalId: string | null;
  address: string | null;
  city: string | null;
  postalCode: string | null;
}
