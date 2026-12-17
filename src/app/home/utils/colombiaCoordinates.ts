export interface CoordinatePoint {
  lat: number;
  lng: number;
}

/**
 * Normaliza nombres de departamentos/municipios para poder compararlos
 * sin importar tildes, mayúsculas ni signos de puntuación.
 */
export const normalizeLocationName = (value: string): string =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, " ")
    .trim();

/**
 * Centroides aproximados de los 32 departamentos + Bogotá D.C.
 * Se usan como ubicación base cuando no se puede geocodificar un municipio.
 */
const departmentCoordinates: Record<string, CoordinatePoint> = {
  AMAZONAS: { lat: -3.5, lng: -70.0 },
  ANTIOQUIA: { lat: 6.9, lng: -75.7 },
  ARAUCA: { lat: 6.6, lng: -70.7 },
  ATLANTICO: { lat: 10.7, lng: -74.9 },
  BOLIVAR: { lat: 8.9, lng: -74.6 },
  BOYACA: { lat: 5.7, lng: -73.0 },
  CALDAS: { lat: 5.3, lng: -75.3 },
  CAQUETA: { lat: 1.2, lng: -74.1 },
  CASANARE: { lat: 5.4, lng: -71.7 },
  CAUCA: { lat: 2.4, lng: -76.9 },
  CESAR: { lat: 9.6, lng: -73.6 },
  CHOCO: { lat: 5.7, lng: -76.8 },
  CORDOBA: { lat: 8.3, lng: -75.8 },
  CUNDINAMARCA: { lat: 4.8, lng: -74.3 },
  "BOGOTA D C": { lat: 4.711, lng: -74.0721 },
  BOGOTA: { lat: 4.711, lng: -74.0721 },
  GUAINIA: { lat: 3.0, lng: -68.4 },
  GUAVIARE: { lat: 1.8, lng: -72.6 },
  HUILA: { lat: 2.5, lng: -75.6 },
  "LA GUAJIRA": { lat: 11.4, lng: -72.4 },
  MAGDALENA: { lat: 10.0, lng: -74.2 },
  META: { lat: 3.4, lng: -73.0 },
  NARINO: { lat: 1.5, lng: -77.5 },
  "NORTE DE SANTANDER": { lat: 8.2, lng: -72.8 },
  PUTUMAYO: { lat: 0.4, lng: -75.9 },
  QUINDIO: { lat: 4.6, lng: -75.7 },
  RISARALDA: { lat: 5.2, lng: -76.0 },
  "ARCHIPIELAGO DE SAN ANDRES PROVIDENCIA Y SANTA CATALINA": {
    lat: 12.55,
    lng: -81.72,
  },
  "SAN ANDRES Y PROVIDENCIA": { lat: 12.55, lng: -81.72 },
  SANTANDER: { lat: 6.7, lng: -73.4 },
  SUCRE: { lat: 8.9, lng: -75.1 },
  TOLIMA: { lat: 3.9, lng: -75.2 },
  "VALLE DEL CAUCA": { lat: 3.8, lng: -76.5 },
  VAUPES: { lat: 0.8, lng: -70.6 },
  VICHADA: { lat: 5.0, lng: -69.5 },
};

export const getDepartmentCoordinates = (
  departamento: string,
): CoordinatePoint | null => {
  const key = normalizeLocationName(departamento);
  if (!key) {
    return null;
  }
  if (departmentCoordinates[key]) {
    return departmentCoordinates[key];
  }

  // Coincidencia parcial (ej. "Bogota D.C. - Cundinamarca").
  const match = Object.keys(departmentCoordinates).find(
    (departmentKey) => key.includes(departmentKey) || departmentKey.includes(key),
  );

  return match ? departmentCoordinates[match] : null;
};
