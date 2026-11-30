import { useEffect, useState } from "react";
import {
  LISTINGS_STORAGE_CHANGED,
  RentalService,
} from "../../services/RentalService";
import type { ListingDefaultType } from "../../types/propertyTypes";
import { Link, useLocation, useNavigate } from "react-router-dom";

type ShortcutBoxesProps = {
  mode: "viewed" | "saved";
  listingKey: string;
};
function ShortcutBoxes({ mode, listingKey }: ShortcutBoxesProps) {
  const [listings, setListings] = useState<ListingDefaultType[]>([]);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    function getListings() {
      const listingsObj =
        RentalService.getFromLocalStorage<ListingDefaultType[]>(listingKey);
      setListings(listingsObj ?? []);
    }
    getListings();

    function handleListingsChanged(event: Event) {
      // handle localstorage changes in a current card
      if (event instanceof CustomEvent && event.detail === listingKey) {
        getListings();
      }
    }
    function handleStorageChanged(event: StorageEvent) {
      // handle localstorage changes in the other card
      if (event.key === listingKey || event.key === null) getListings();
    }
    window.addEventListener(LISTINGS_STORAGE_CHANGED, handleListingsChanged);
    window.addEventListener("storage", handleStorageChanged);
    return () => {
      window.removeEventListener(
        LISTINGS_STORAGE_CHANGED,
        handleListingsChanged,
      );
      window.removeEventListener("storage", handleStorageChanged);
    };
  }, [listingKey, pathname]);
  return (
    <section className="mt-14" aria-labelledby="recent-heading">
      <div className="flex flex-wrap items-end justify-between gap-3 p-2">
        <div>
          {mode === "viewed" ? (
            <h2
              id="recent-heading"
              className="text-xl font-semibold text-[#16324f] dark:text-white"
            >
              Recently viewed
            </h2>
          ) : (
            <h2
              id="recent-heading"
              className="text-xl font-semibold text-[#16324f] dark:text-white"
            >
              Your offers saved for later
            </h2>
          )}

          <p className="mt-1 text-sm text-[#6b7280] dark:text-slate-400">
            Pick up where you left off.
          </p>
        </div>
        <Link
          className="text-sm font-semibold text-[#2f80ed] hover:underline"
          to={mode === "viewed" ? "/listings" : "/saved"}
          onClick={() =>
            window.scrollTo({
              top: 0,
              behavior: "smooth",
            })
          }
        >
          View all listings
        </Link>
      </div>

      {listings.length > 0 && (
        <div
          className="mt-5 flex gap-4 overflow-x-auto pb-4 px-2"
          role="region"
          aria-label="Recently viewed listings"
          tabIndex={0}
        >
          {listings.map((listing) => (
            <article
              onClick={() => navigate(`/rental-detail/${listing.pk}`)}
              className="group relative flex h-64 w-[95%] shrink-0 cursor-pointer flex-col overflow-hidden rounded-xl border border-[#c2c9d2] bg-slate-900 sm:h-72 sm:w-[calc((100%_-_2rem)/2)] md:w-[calc((100%_-_2rem)/3)] lg:w-[calc((100%_-_3rem)/3)] dark:border-slate-800"
              key={listing.pk}
              tabIndex={0}
            >
              {listing.apartment_photos[0] ? (
                <img
                  src={listing.apartment_photos[0].img}
                  alt={listing.title}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center bg-slate-200 text-sm text-[#6b7280] dark:bg-slate-800 dark:text-slate-400">
                  No image available
                </div>
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-black/10" />

              <h3 className="absolute inset-x-0 top-0 line-clamp-2 break-words p-4 text-lg font-semibold text-white transition-all duration-300 group-hover:opacity-0 group-focus:opacity-0 group-focus-within:opacity-0 sm:p-5">
                {listing.title}
              </h3>

              <div className="relative z-10 flex min-h-0 w-[100%] flex-1 -translate-x-full flex-col justify-between overflow-y-auto bg-slate-900/90 p-4 text-white opacity-0 backdrop-blur-sm transition-all duration-400 ease-out group-hover:translate-x-0 group-hover:opacity-100 group-focus:translate-x-0 group-focus:opacity-100 group-focus-within:translate-x-0 group-focus-within:opacity-100 sm:p-5">
                <div>
                  <span className="mb-2.5 inline-block max-w-full truncate rounded-full bg-white/90 px-2.5 py-1 text-xs font-medium text-[#16324f]">
                    {listing.street} {listing.home_number}, {listing.city}
                  </span>

                  <h3 className="line-clamp-2 break-words font-semibold leading-snug text-white">
                    {listing.title}
                  </h3>

                  <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-sm text-slate-200">
                    <span>{listing.number_of_rooms} rooms</span>
                    <span>{listing.square_meters} m²</span>
                    <span>Floor: {listing.floor_number}</span>
                    <span>Levels: {listing.number_of_levels}</span>
                    <span className="capitalize">
                      {listing.building_type.replaceAll("_", " ").toLowerCase()}
                    </span>
                  </div>

                  <div className="mt-2.5 line-clamp-3 leading-6">
                    {listing.filters.slice(0, 10).map((filter) => (
                      <span
                        key={filter.pk}
                        className="mr-1.5 inline-block whitespace-nowrap rounded bg-white/15 px-2 py-0.5 text-xs text-slate-200"
                      >
                        {filter.name}
                      </span>
                    ))}
                  </div>
                </div>

                <p className="mt-4 text-sm font-semibold text-white">
                  {listing.price}
                  <span className="font-normal text-slate-200"> / month</span>
                </p>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default ShortcutBoxes;
