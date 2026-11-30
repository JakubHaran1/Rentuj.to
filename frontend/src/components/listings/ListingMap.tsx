import { useEffect, useRef } from "react";
import {
  Icon,
  LayerGroup,
  LeafletMap,
  Marker,
  TileLayer,
  ZoomControl,
} from "leaflet";
import markerUrl from "../../assets/marker.svg";
import "leaflet/dist/leaflet.css";
import type { ListingDefaultType } from "../../types/propertyTypes";
import { createListingMapPopup } from "./listingMapPopup";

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
    }).setView([listing.latitude, listing.longitude], 18);
    new ZoomControl({ position: "bottomright" }).addTo(map);
    new TileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      noWrap: true,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);

    const markers = new LayerGroup().addTo(map);
    const popup = createListingMapPopup(listing);

    const customIcon = new Icon({
      iconUrl: markerUrl,
      iconSize: [42, 42],
      iconAnchor: [16, 32],
      popupAnchor: [0, -32],
    });
    new Marker([listing.latitude, listing.longitude], { icon: customIcon })
      .bindPopup(popup, { className: "listing-map-popup" })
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
