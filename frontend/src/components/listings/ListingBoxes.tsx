import { useState } from "react";
import type { ListingDefaultType } from "../../types/propertyTypes";
import Button from "../common/forms/Button";
import ConfirmDeletePopUp from "./ConfirmDeletePopUp";
import { useNavigate } from "react-router-dom";

type ListingBoxesProps = {
  boxType?: string;
  boxData: ListingDefaultType[];
  editable?: boolean;
  onDelete?: (listing: ListingDefaultType) => void;
};

function ListingBoxes({
  boxType,
  boxData,
  editable = false,
  onDelete,
}: ListingBoxesProps) {
  const [listingToDelete, setListingToDelete] =
    useState<ListingDefaultType | null>(null);
  const [expandedFiltersId, setExpandedFiltersId] = useState<number | null>(
    null,
  );
  const navigate = useNavigate();

  return (
    <>
      <section
        className="grid grid-cols-1 auto-rows-fr gap-4"
        aria-labelledby={boxType}
      >
        {boxData.map((listing) => {
          const details = listing;
          const mainImage = details.apartment_photos[0]?.img;
          const filtersExpanded = expandedFiltersId === listing.pk;
          const visibleFilters = details.filters.slice(
            0,
            filtersExpanded ? details.filters.length : 5,
          );

          return (
            <article
              onClick={() => navigate(`/rental-detail/${listing.pk}`)}
              className="flex h-full cursor-pointer flex-col overflow-hidden rounded-xl border border-[#c2c9d2] bg-[#e9edf2] shadow-sm transition-colors hover:bg-[#dfe3e9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2f80ed] sm:flex-row dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800"
              key={listing.pk}
            >
              <div className="relative h-40 w-full shrink-0 bg-slate-200 sm:h-auto sm:w-72 dark:bg-slate-800">
                {mainImage ? (
                  <img
                    src={mainImage}
                    alt={listing.title}
                    className="h-full w-full object-cover sm:absolute sm:inset-0"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-[#6b7280] dark:text-slate-400">
                    No image available
                  </div>
                )}
              </div>

              <div className="flex min-w-0 flex-1 flex-col justify-between p-4 sm:p-5">
                <div className="flex flex-col">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h3 className="truncate text-lg font-semibold text-[#16324f] dark:text-white">
                        {listing.title}
                      </h3>
                      <p className="mt-1 truncate text-sm text-[#6b7280] dark:text-slate-400">
                        {listing.street} {listing.home_number}, {listing.city}
                      </p>
                    </div>

                    {editable && (
                      <div className="flex shrink-0 items-center gap-2">
                        <Button
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/rental-edit/${listing.pk}`);
                          }}
                          aria-label={`Edit ${listing.title}`}
                          className="rounded-lg !p-2"
                          variant="secondary"
                        >
                          <i className="fa-solid fa-pen-to-square" />
                        </Button>
                        <button
                          type="button"
                          aria-label={`Delete ${listing.title}`}
                          className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-red-500 px-3 py-2.5 text-sm text-red-600 transition-colors hover:bg-red-500 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500"
                          onClick={(e) => {
                            e.stopPropagation();
                            setListingToDelete(listing);
                          }}
                        >
                          <i className="fa-solid fa-trash" />
                        </button>
                      </div>
                    )}
                  </div>

                  {listing.description?.trim() && (
                    <p className="mt-2 line-clamp-3 shrink-0 break-words text-sm text-[#6b7280] dark:text-slate-400">
                      {listing.description}
                    </p>
                  )}

                  <div
                    className={`mt-3 flex h-10 items-center gap-1.5 text-xs text-[#536454] dark:text-slate-300 ${
                      filtersExpanded
                        ? "flex-wrap overflow-y-auto pr-1"
                        : "flex-nowrap overflow-hidden"
                    }`}
                  >
                    <span className="shrink-0 rounded-full bg-white/70 px-2 py-0.5 dark:bg-slate-800">
                      {listing.square_meters} m²
                    </span>

                    {visibleFilters.map((filter) => (
                      <span
                        className="shrink-0 whitespace-nowrap rounded-full bg-white/70 px-2 py-0.5 dark:bg-slate-800"
                        key={filter.pk}
                      >
                        {filter.name}
                      </span>
                    ))}

                    {details.filters.length > 5 && (
                      <button
                        aria-expanded={filtersExpanded}
                        className="shrink-0 cursor-pointer rounded-full bg-white/70 px-2 py-0.5 font-semibold text-[#2f80ed] underline dark:bg-slate-800"
                        onClick={(event) => {
                          event.stopPropagation();
                          setExpandedFiltersId((current) =>
                            current === listing.pk ? null : listing.pk,
                          );
                        }}
                        type="button"
                      >
                        {filtersExpanded ? "See less" : "See more"}
                      </button>
                    )}
                  </div>
                </div>

                <p className="mt-auto pt-2 text-lg font-semibold text-[#1f2937] dark:text-slate-100">
                  {details.price}{" "}
                  <span className="text-sm font-normal">/ month</span>
                </p>
              </div>
            </article>
          );
        })}
      </section>

      {editable && (
        <ConfirmDeletePopUp
          listingToDelete={listingToDelete}
          setListingToDelete={setListingToDelete}
          onDelete={onDelete}
        />
      )}
    </>
  );
}

export default ListingBoxes;
