import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Village, WaterComplaint, EmergencyRequest } from '../types';

interface PuttalamMapProps {
  villages: Village[];
  complaints: WaterComplaint[];
  emergencies: EmergencyRequest[];
}

export function PuttalamMap({ villages, complaints, emergencies }: PuttalamMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      scrollWheelZoom: false,
    }).setView([7.88, 79.88], 9);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 14,
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const group = layerGroupRef.current;
    if (!group) return;
    group.clearLayers();

    villages.forEach((v) => {
      const openC = complaints.filter(
        (c) => c.villageId === v.id && c.status !== 'Resolved'
      ).length;
      const activeE = emergencies.filter(
        (e) => e.villageId === v.id && e.status !== 'Delivered'
      ).length;

      const color = activeE > 0 ? '#dc2626' : openC > 0 ? '#d97706' : '#059669';
      const radius = activeE > 0 ? 12 : openC > 0 ? 10 : 8;

      const marker = L.circleMarker([v.latitude, v.longitude], {
        radius,
        color: '#ffffff',
        weight: 2,
        fillColor: color,
        fillOpacity: 0.92,
      });

      const popupEl = document.createElement('div');
      popupEl.style.fontFamily = 'Plus Jakarta Sans, system-ui, sans-serif';
      popupEl.style.minWidth = '170px';

      const title = document.createElement('strong');
      title.style.color = '#0a2e42';
      title.textContent = v.name;
      popupEl.appendChild(title);

      const br1 = document.createElement('br');
      popupEl.appendChild(br1);

      const divLabel = document.createElement('span');
      divLabel.style.fontSize = '12px';
      divLabel.style.color = '#64748b';
      divLabel.textContent = v.division;
      popupEl.appendChild(divLabel);

      const hr = document.createElement('hr');
      hr.style.margin = '6px 0';
      hr.style.borderColor = '#e2e8f0';
      popupEl.appendChild(hr);

      const stats = document.createElement('div');
      stats.style.fontSize = '12px';
      stats.style.color = '#0f172a';
      stats.innerHTML = `Open Complaints: <strong>${openC}</strong><br/>Active Emergencies: <strong>${activeE}</strong>`;
      popupEl.appendChild(stats);

      marker.bindPopup(popupEl);
      marker.addTo(group);
    });
  }, [villages, complaints, emergencies]);

  return (
    <div
      ref={containerRef}
      className="aq-leaflet-map border border-sky-200 bg-sky-50"
      aria-label="Interactive Puttalam District map showing open complaints and emergency requests by village"
    />
  );
}
