export interface GeoJsonPolygon {
  type: 'Polygon';
  coordinates: number[][][];
}

export interface FlightArea {
  id: string;
  applicationId: string;
  geometry: GeoJsonPolygon;
  centerLat: number;
  centerLng: number;
  createdAt: string;
  updatedAt: string;
}
