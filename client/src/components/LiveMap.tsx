'use client';

import React, { useEffect, useRef } from 'react';
import 'leaflet/dist/leaflet.css';

interface LiveMapProps {
  centerLat: number;
  centerLng: number;
  partnerLat?: number | null;
  partnerLng?: number | null;
  interactivePin?: boolean;
  onPinChange?: (lat: number, lng: number) => void;
  heightClass?: string;
}

export default function LiveMap({
  centerLat,
  centerLng,
  partnerLat,
  partnerLng,
  interactivePin = false,
  onPinChange,
  heightClass = 'h-56'
}: LiveMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<any>(null);
  const customerMarkerRef = useRef<any>(null);
  const partnerMarkerRef = useRef<any>(null);
  const routeLineRef = useRef<any>(null);

  useEffect(() => {
    let isMounted = true;
    if (!containerRef.current) return;

    import('leaflet').then((L) => {
      if (!isMounted || !containerRef.current) return;

      if (!mapRef.current) {
        const tileUrl =
          process.env.NEXT_PUBLIC_MAP_TILE_URL ||
          'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

        const map = L.map(containerRef.current, {
          center: [centerLat, centerLng],
          zoom: 14,
          zoomControl: true
        });

        L.tileLayer(tileUrl, {
          attribution: '&copy; OpenStreetMap contributors',
          maxZoom: 19
        }).addTo(map);

        const customerIcon = L.divIcon({
          className: 'custom-customer-pin',
          html: `<div style="background:#ea580c;color:#fff;width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:15px;border:3px solid #fff;box-shadow:0 4px 10px rgba(0,0,0,0.3);">📍</div>`,
          iconSize: [30, 30],
          iconAnchor: [15, 15]
        });

        const marker = L.marker([centerLat, centerLng], {
          icon: customerIcon,
          draggable: interactivePin
        }).addTo(map);

        if (interactivePin) {
          marker.on('dragend', () => {
            const pos = marker.getLatLng();
            onPinChange?.(Number(pos.lat.toFixed(6)), Number(pos.lng.toFixed(6)));
          });
          map.on('click', (e: any) => {
            marker.setLatLng(e.latlng);
            onPinChange?.(Number(e.latlng.lat.toFixed(6)), Number(e.latlng.lng.toFixed(6)));
          });
        }

        mapRef.current = map;
        customerMarkerRef.current = marker;
      } else {
        customerMarkerRef.current?.setLatLng([centerLat, centerLng]);
        if (!partnerLat || !partnerLng) {
          mapRef.current.setView([centerLat, centerLng], 14);
        }
      }

      // Live Moving Partner Marker & Route Polyline
      if (typeof partnerLat === 'number' && typeof partnerLng === 'number') {
        const partnerIcon = L.divIcon({
          className: 'custom-partner-pin',
          html: `<div style="background:#0f172a;color:#fff;width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:17px;border:3px solid #10b981;box-shadow:0 4px 12px rgba(16,185,129,0.45);">🛵</div>`,
          iconSize: [34, 34],
          iconAnchor: [17, 17]
        });

        if (!partnerMarkerRef.current) {
          partnerMarkerRef.current = L.marker([partnerLat, partnerLng], { icon: partnerIcon }).addTo(
            mapRef.current
          );
        } else {
          partnerMarkerRef.current.setLatLng([partnerLat, partnerLng]);
        }

        const latlngs: [number, number][] = [
          [partnerLat, partnerLng],
          [centerLat, centerLng]
        ];
        if (!routeLineRef.current) {
          routeLineRef.current = L.polyline(latlngs, {
            color: '#ea580c',
            weight: 4,
            dashArray: '8, 8'
          }).addTo(mapRef.current);
        } else {
          routeLineRef.current.setLatLngs(latlngs);
        }

        const bounds = L.latLngBounds(latlngs);
        mapRef.current.fitBounds(bounds, { padding: [36, 36], maxZoom: 15 });
      }
    });

    return () => {
      isMounted = false;
    };
  }, [centerLat, centerLng, partnerLat, partnerLng, interactivePin]);

  useEffect(() => {
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`w-full ${heightClass} rounded-2xl overflow-hidden border border-slate-200 z-0`}
    />
  );
}
