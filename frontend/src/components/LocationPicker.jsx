import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { MapPin, Crosshair } from 'lucide-react';

// Use clean inline SVG marker icon so Vite bundling never breaks Leaflet default PNG icon paths
const pinIcon = L.divIcon({
  className: 'civicpulse-map-pin',
  html: `<div style="width:28px;height:28px;background:#0d9488;border:3px solid #ffffff;border-radius:50% 50% 50% 0;transform:rotate(-45deg);box-shadow:0 2px 8px rgba(15,34,61,0.35);"></div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 28],
});

const DEFAULT_CENTER = [28.6139, 77.209]; // New Delhi fallback center

export default function LocationPicker({
  latitude,
  longitude,
  onChange,
  readOnly = false,
  height = '260px',
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);

  const hasCoords =
    latitude !== null &&
    latitude !== undefined &&
    latitude !== '' &&
    longitude !== null &&
    longitude !== undefined &&
    longitude !== '' &&
    !Number.isNaN(Number(latitude)) &&
    !Number.isNaN(Number(longitude));

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return undefined;

    const initialCenter = hasCoords ? [Number(latitude), Number(longitude)] : DEFAULT_CENTER;
    const map = L.map(containerRef.current, {
      center: initialCenter,
      zoom: hasCoords ? 15 : 12,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    if (hasCoords) {
      markerRef.current = L.marker(initialCenter, { icon: pinIcon }).addTo(map);
    }

    if (!readOnly && onChange) {
      map.on('click', (e) => {
        const lat = Number(e.latlng.lat.toFixed(6));
        const lng = Number(e.latlng.lng.toFixed(6));
        if (markerRef.current) {
          markerRef.current.setLatLng([lat, lng]);
        } else {
          markerRef.current = L.marker([lat, lng], { icon: pinIcon }).addTo(map);
        }
        onChange({ latitude: lat, longitude: lng });
      });
    }

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!mapRef.current || !hasCoords) return;
    const lat = Number(latitude);
    const lng = Number(longitude);
    if (markerRef.current) {
      markerRef.current.setLatLng([lat, lng]);
    } else {
      markerRef.current = L.marker([lat, lng], { icon: pinIcon }).addTo(mapRef.current);
    }
    mapRef.current.setView([lat, lng], 15);
  }, [latitude, longitude, hasCoords]);

  const handleUseMyLocation = () => {
    if (!navigator.geolocation || !onChange) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        onChange({ latitude: lat, longitude: lng });
      },
      () => {
        // Silently ignore if user denies geolocation permission
      }
    );
  };

  return (
    <div className="space-y-2">
      {!readOnly && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 text-teal-600" />
            Click on the map to pin the exact issue location (optional)
          </span>
          <button
            type="button"
            onClick={handleUseMyLocation}
            className="inline-flex items-center gap-1 font-medium text-teal-700 hover:text-teal-800"
          >
            <Crosshair className="h-3.5 w-3.5" />
            Use my current location
          </button>
        </div>
      )}
      <div
        ref={containerRef}
        style={{ height }}
        className="w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100"
      />
      {hasCoords && (
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>
            Coordinates: <strong className="text-slate-700">{Number(latitude).toFixed(5)}</strong>,{' '}
            <strong className="text-slate-700">{Number(longitude).toFixed(5)}</strong>
          </span>
          {!readOnly && onChange && (
            <button
              type="button"
              onClick={() => {
                if (markerRef.current && mapRef.current) {
                  mapRef.current.removeLayer(markerRef.current);
                  markerRef.current = null;
                }
                onChange({ latitude: '', longitude: '' });
              }}
              className="font-medium text-red-600 hover:underline"
            >
              Clear pin
            </button>
          )}
        </div>
      )}
    </div>
  );
}
