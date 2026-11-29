import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  LatLngBounds,
  LayerGroup,
  LeafletMap,
  Marker,
  TileLayer,
  ZoomControl,
} from "leaflet";
import "leaflet/dist/leaflet.css";
import { publicApi } from "../../api/public";

import { useForm } from "react-hook-form";
import ErrorMessage from "../../components/common/forms/ErrorMessage";
import SuggestionField from "../../components/common/suggestions/SuggestionField";
import Button from "../../components/common/forms/Button";
import { GeoService } from "../../services/geoService";
import { handleDrfGetError } from "../../services/helpers";

type MapListing = {
  pk: number;
  title: string;
  city: string;
  price: number;
  latitude: number;
  longitude: number;
};

const europeBounds = new LatLngBounds([25, -32], [82, 60]);

function MapPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState("Loading listings...");
  const [tileError, setTileError] = useState(false);
  const [error, setError] = useState("");
  const mapRef = useRef<LeafletMap | null>(null);
  const searchForm = useForm({
    defaultValues: {
      localization: "",
    },
  });
  const handleLocSearch = async (data: { localization: string }) => {
    try {
      const resp = await GeoService.addressAutocomplete(data.localization);
      const loc = resp[0];
      if (!loc) {
        setError("Location not found.");
        return;
      }
      if (europeBounds.contains([loc.properties.lat, loc.properties.lon])) {
        mapRef.current?.setView([loc.properties.lat, loc.properties.lon], 10);
      } else {
        setError("The selected location is outside Europe.");
      }
    } catch (error: unknown) {
      handleDrfGetError(error, setError);
    }
  };
  useEffect(() => {
    if (!containerRef.current) return;

    const map = new LeafletMap(containerRef.current, {
      zoomControl: false,
      minZoom: 3,
      maxBounds: europeBounds,
      maxBoundsViscosity: 1,
    }).setView([52.2297, 21.0122], 10);
    new ZoomControl({ position: "bottomright" }).addTo(map);
    const tiles = new TileLayer(
      "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
      {
        maxZoom: 19,
        noWrap: true,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      },
    ).addTo(map);
    mapRef.current = map;

    tiles.on("tileerror", () => setTileError(true));
    const markers = new LayerGroup().addTo(map);
    let controller: AbortController | undefined;
    let disposed = false;

    navigator.geolocation.getCurrentPosition((loc) => {
      const coords: [number, number] = [
        loc.coords.latitude,
        loc.coords.longitude,
      ];

      if (europeBounds.contains(coords)) {
        map.setView(coords, 10);
      }
    });

    function clearResults() {
      controller?.abort();
      markers.clearLayers();
      setStatus("Loading listings...");
    }

    async function loadListings() {
      clearResults();
      controller = new AbortController();
      const request = controller;
      const bounds = map.getBounds();
      const params = {
        south: Math.max(europeBounds.getSouth(), bounds.getSouth()),
        north: Math.min(europeBounds.getNorth(), bounds.getNorth()),
        west: Math.max(europeBounds.getWest(), bounds.getWest()),
        east: Math.min(europeBounds.getEast(), bounds.getEast()),
      };

      try {
        const response = await publicApi.get<MapListing[]>(
          "rentals/listings/map",
          {
            params,
            signal: request.signal,
          },
        );
        if (disposed || request.signal.aborted) return;
        for (const listing of response.data) {
          const popup = document.createElement("div");
          const title = document.createElement("strong");
          title.textContent = listing.title || listing.city;
          const details = document.createElement("p");
          details.textContent = `${listing.city} · ${listing.price} PLN`;
          const link = document.createElement("a");
          link.href = `/rental-detail/${listing.pk}`;
          link.textContent = "View listing";
          popup.append(title, details, link);
          new Marker([listing.latitude, listing.longitude])
            .bindPopup(popup)
            .addTo(markers);
        }
        setStatus(`${response.data.length} listings in this area`);
      } catch {
        if (!disposed && !request.signal.aborted) {
          setStatus("Could not load listings. Move the map to try again.");
        }
      }
    }

    map.on("movestart", clearResults);
    map.on("moveend", loadListings);
    void loadListings();

    return () => {
      disposed = true;
      controller?.abort();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  return (
    <main className="relative h-dvh w-full">
      <div
        ref={containerRef}
        className="h-full w-full"
        aria-label="Rental listings map"
      />
      <div className="absolute flex items-center left-4 top-4 z-[1000] max-w-[calc(100%-2rem)] rounded-2xl  border border-[#c2c9d2] bg-[#e9edf2] shadow-sm dark:border-slate-800 dark:bg-slate-900 p-3">
        <div className="me-3">
          <Link
            className="font-semibold  text-[#2f80ed] underline text-sm"
            to="/listings"
          >
            <i className="fa-solid fa-arrow-left-long"></i> Back to listings
          </Link>
          <div>
            <p role="status" className="mt-1 w-40">
              {status}
            </p>
          </div>
          {tileError && (
            <ErrorMessage txt="Some map tiles could not be loaded." />
          )}
          <ErrorMessage txt={error} />
        </div>
        <form
          className="flex items-end"
          onSubmit={(event) => {
            searchForm.handleSubmit(handleLocSearch)(event);
          }}
        >
          <SuggestionField
            registration={searchForm.register("localization", {
              required: "This file is required",
            })}
            onSuggestionSelect={(suggestion) => {
              searchForm.setValue("localization", suggestion, {
                shouldDirty: true,
              });
            }}
            className="min-w-0 mt-0"
            inputClassName="rounded-r-none"
            label="Location"
            type=""
            error={searchForm.formState.errors.localization?.message}
            placeholder="Pass city or street where you would like to live"
          />
          <Button
            className="h-10 min-w-0 rounded-l-none rounded-r-lg px-3"
            type="submit"
          >
            <i className="fa-solid fa-arrow-right-long"></i>
          </Button>
        </form>
      </div>
    </main>
  );
}

export default MapPage;
