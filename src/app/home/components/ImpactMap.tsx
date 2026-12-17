import { useEffect, useMemo, useState } from "react";
import L from "leaflet";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import {
  getDepartmentCoordinates,
  normalizeLocationName,
  type CoordinatePoint,
} from "../utils/colombiaCoordinates";

interface ImpactMapProps {
  departamentos?: unknown;
  municipios?: unknown;
}

interface MapPoint extends CoordinatePoint {
  id: string;
  label: string;
  departamento: string;
  kind: "municipio" | "departamento";
}

const COLOMBIA_CENTER: [number, number] = [4.57, -74.29];
const MAX_MUNICIPIOS = 10;
const NOMINATIM_DELAY_MS = 1100;

const toLocationList = (value: unknown): string[] => {
  if (!value) {
    return [];
  }
  if (Array.isArray(value)) {
    return value
      .filter((item): item is string => typeof item === "string")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  if (typeof value === "string") {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
};

const delay = (ms: number) =>
  new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms);
  });

const geocodeCache = new Map<string, CoordinatePoint | null>();
const geocodeInFlight = new Map<string, Promise<CoordinatePoint | null>>();

const geocodeMunicipio = (
  municipio: string,
  departamento?: string,
): Promise<CoordinatePoint | null> => {
  const key = normalizeLocationName(
    `${municipio}|${departamento ?? ""}`,
  );
  if (geocodeCache.has(key)) {
    return Promise.resolve(geocodeCache.get(key) ?? null);
  }

  const inFlight = geocodeInFlight.get(key);
  if (inFlight) {
    return inFlight;
  }

  const request = (async (): Promise<CoordinatePoint | null> => {
    const query = [municipio, departamento, "Colombia"].filter(Boolean).join(", ");
    const params = new URLSearchParams({
      q: query,
      format: "json",
      limit: "1",
      countrycodes: "co",
    });

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?${params.toString()}`,
        { headers: { Accept: "application/json" } },
      );
      if (!response.ok) {
        // Fallo transitorio: no se cachea para poder reintentar.
        return null;
      }
      const data: Array<{ lat: string; lon: string }> = await response.json();
      const first = data[0];
      const result = first
        ? { lat: Number(first.lat), lng: Number(first.lon) }
        : null;
      geocodeCache.set(key, result);
      return result;
    } catch {
      return null;
    }
  })().finally(() => {
    geocodeInFlight.delete(key);
  });

  geocodeInFlight.set(key, request);
  return request;
};

const createMarkerIcon = (kind: MapPoint["kind"]) =>
  L.divIcon({
    className: "",
    html: `<span style="display:block;width:18px;height:18px;border-radius:9999px;background:${
      kind === "municipio" ? "#15803d" : "#2563eb"
    };border:3px solid #ffffff;box-shadow:0 0 0 2px rgba(0,0,0,0.18)"></span>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
    popupAnchor: [0, -10],
  });

const municipioIcon = createMarkerIcon("municipio");
const departamentoIcon = createMarkerIcon("departamento");

function MapViewport({ points }: { points: MapPoint[] }) {
  const map = useMap();

  useEffect(() => {
    // El mapa vive dentro de un modal: recalcular el tamaño cuando ya es visible.
    const sizeTimer = window.setTimeout(() => map.invalidateSize(), 250);

    if (points.length === 1) {
      map.setView([points[0].lat, points[0].lng], 10);
    } else if (points.length > 1) {
      map.fitBounds(
        L.latLngBounds(points.map((point) => [point.lat, point.lng])),
        { padding: [32, 32], maxZoom: 9 },
      );
    } else {
      map.setView(COLOMBIA_CENTER, 5);
    }

    return () => window.clearTimeout(sizeTimer);
  }, [map, points]);

  return null;
}

export function ImpactMap({ departamentos, municipios }: ImpactMapProps) {
  const departamentosList = useMemo(
    () => toLocationList(departamentos),
    [departamentos],
  );
  const municipiosList = useMemo(() => toLocationList(municipios), [municipios]);

  const [municipioPoints, setMunicipioPoints] = useState<MapPoint[]>([]);
  const [locating, setLocating] = useState(false);

  const departamentoPoints = useMemo(
    () =>
      departamentosList.reduce<MapPoint[]>((acc, departamento) => {
        const coords = getDepartmentCoordinates(departamento);
        if (coords) {
          acc.push({
            id: `dept-${normalizeLocationName(departamento)}`,
            label: departamento,
            departamento,
            kind: "departamento",
            ...coords,
          });
        }
        return acc;
      }, []),
    [departamentosList],
  );

  const targetMunicipios = useMemo(
    () => municipiosList.slice(0, MAX_MUNICIPIOS),
    [municipiosList],
  );
  const targetMunicipiosKey = targetMunicipios.join("|");
  const departamentosKey = departamentosList.join("|");

  useEffect(() => {
    let cancelled = false;
    setMunicipioPoints([]);

    if (targetMunicipios.length === 0) {
      setLocating(false);
      return;
    }

    setLocating(true);

    const run = async () => {
      const resolved: MapPoint[] = [];
      for (let index = 0; index < targetMunicipios.length; index += 1) {
        if (cancelled) {
          return;
        }
        const municipio = targetMunicipios[index];
        const departamento =
          departamentosList.length === 1 ? departamentosList[0] : undefined;
        const coords = await geocodeMunicipio(municipio, departamento);
        if (cancelled) {
          return;
        }
        if (coords) {
          resolved.push({
            id: `mun-${normalizeLocationName(municipio)}-${index}`,
            label: municipio,
            departamento: departamento ?? "",
            kind: "municipio",
            ...coords,
          });
          setMunicipioPoints([...resolved]);
        }
        if (index < targetMunicipios.length - 1) {
          await delay(NOMINATIM_DELAY_MS);
        }
      }
      if (!cancelled) {
        setLocating(false);
      }
    };

    run();

    return () => {
      cancelled = true;
    };
  }, [targetMunicipiosKey, departamentosKey]);

  const points = useMemo(
    () => (municipioPoints.length > 0 ? municipioPoints : departamentoPoints),
    [departamentoPoints, municipioPoints],
  );

  return (
    <div className="relative h-full w-full">
      <MapContainer
        center={COLOMBIA_CENTER}
        scrollWheelZoom={false}
        style={{ height: "100%", width: "100%" }}
        zoom={5}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapViewport points={points} />
        {points.map((point) => (
          <Marker
            key={point.id}
            icon={point.kind === "municipio" ? municipioIcon : departamentoIcon}
            position={[point.lat, point.lng]}
          >
            <Popup>
              <div className="text-sm">
                {point.kind === "municipio" ? (
                  <>
                    <p className="font-semibold">Municipio: {point.label}</p>
                    {point.departamento && (
                      <p className="text-xs text-gray-600">
                        Departamento: {point.departamento}
                      </p>
                    )}
                  </>
                ) : (
                  <>
                    <p className="font-semibold">Departamento: {point.label}</p>
                    {municipiosList.length > 0 && (
                      <p className="text-xs text-gray-600">
                        {municipiosList.length === 1 ? "Municipio" : "Municipios"}:{" "}
                        {municipiosList.join(", ")}
                      </p>
                    )}
                    <p className="text-[10px] text-gray-500">
                      Ubicación aproximada del departamento
                    </p>
                  </>
                )}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      {locating && (
        <div className="pointer-events-none absolute right-2 top-2 z-[1000] rounded-md bg-white/90 px-2 py-1 text-[10px] font-medium text-gray-600 shadow">
          Ubicando municipios…
        </div>
      )}
    </div>
  );
}
