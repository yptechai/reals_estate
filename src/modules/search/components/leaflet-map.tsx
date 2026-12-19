"use client";

import { useEffect, useRef } from "react";
import type { PublicListingView } from "@/modules/search/projector";
import { formatInrFromPaise } from "@/shared/utils/money";

export function LeafletSearchMap({ listings }: { listings: PublicListingView[] }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<import("leaflet").Map | null>(null);

  useEffect(() => {
    let active = true;
    async function initMap() {
      if (!containerRef.current) return;
      const L = (await import("leaflet")).default;

      if (!active || !containerRef.current) return;

      if (!mapRef.current) {
        mapRef.current = L.map(containerRef.current).setView([21.1702, 72.8111], 12);
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: "&copy; OpenStreetMap contributors",
        }).addTo(mapRef.current);
      }

      const map = mapRef.current;
      // Clear existing circle markers before drawing filtered results
      map.eachLayer((layer) => {
        if (layer instanceof L.CircleMarker) {
          map.removeLayer(layer);
        }
      });

      const valid = listings.filter((l) => l.approxLat !== null && l.approxLng !== null);
      for (const item of valid) {
        L.circleMarker([item.approxLat!, item.approxLng!], {
          radius: 9,
          color: item.verified ? "#0e7c66" : "#0f2942",
          fillColor: item.verified ? "#0e7c66" : "#0f2942",
          fillOpacity: 0.75,
        })
          .addTo(map)
          .bindPopup(
            `<strong>${item.title}</strong><br/>${item.microMarketName} · ${formatInrFromPaise(item.pricePaise, { compact: true })}<br/><small>Approximate location only</small><br/><a href="/listings/${item.id}">View details →</a>`
          );
      }

      if (valid.length > 0) {
        const bounds = L.latLngBounds(valid.map((v) => [v.approxLat!, v.approxLng!]));
        map.fitBounds(bounds, { padding: [30, 30], maxZoom: 13 });
      }
    }

    initMap();
    return () => {
      active = false;
    };
  }, [listings]);

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-surface">
      <link
        rel="stylesheet"
        href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
        crossOrigin=""
      />
      <div ref={containerRef} className="h-[420px] w-full" aria-label="Surat listings map (approximate pins)" />
      <p className="border-t border-line px-3 py-2 text-xs text-ink-muted">
        OpenStreetMap (free tiles). Pins show approximate neighbourhood locations (~1 km radius) to protect seller privacy.
      </p>
    </div>
  );
}
