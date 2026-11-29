import { useEffect, useRef } from "react";
import {
  LayerGroup,
  LeafletMap,
  Marker,
  TileLayer,
  ZoomControl,
} from "leaflet";
import "leaflet/dist/leaflet.css";
import type { ListingDefaultType } from "../../types/propertyTypes";

type MapProps = {
  listing: ListingDefaultType;
};

function MapPage({ listing }: MapProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    if (!listing.latitude || !listing.longitude) {
      return;
    }

    const map = new LeafletMap(containerRef.current, {
      zoomControl: false,
      minZoom: 3,
      maxBoundsViscosity: 1,
    }).setView([listing.latitude, listing.longitude], 6);
    new ZoomControl({ position: "bottomright" }).addTo(map);
    new TileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      noWrap: true,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);

    const markers = new LayerGroup().addTo(map);
    const popup = document.createElement("div");
    const title = document.createElement("strong");
    title.textContent = listing.title || listing.city;
    const details = document.createElement("p");
    details.textContent = `${listing.city} · ${listing.price} PLN`;
    popup.append(title, details);
    new Marker([listing.latitude, listing.longitude])
      .bindPopup(popup)
      .addTo(markers);

    map.invalidateSize();

    return () => {
      map.remove();
    };
  }, [listing]);

  return (
    <section className="relative h-[400px] w-full">
      <div
        ref={containerRef}
        className="h-full w-full"
        aria-label="listings map"
      />
    </section>
  );
}

export default MapPage;
