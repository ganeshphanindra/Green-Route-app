export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  createdAt: string;
}

export interface RouteItem {
  id: string;
  origin: string;
  destination: string;
  distanceKm: number;
  carbonSavedKg: number;
  createdAt: string;
}

export interface AnalyticsData {
  totalDistance: number;
  totalCarbonSaved: number;
  routesCompleted: number;
}
