import { useEffect, useState } from "react";
import Button from "../../components/common/forms/Button";
import ListingBoxes from "../../components/listings/ListingBoxes";

import type { ListingDefaultType } from "../../types/propertyTypes";
import { RentalService } from "../../services/RentalService";
import { SAVED_LISTINGS_KEY } from "../../services/RentalService";

type listingSavedProps = {
  listingKey: string;
};

function SavedListings({ listingKey }: listingSavedProps) {
  const [listingsObj, setListingsObj] = useState<ListingDefaultType[]>([]);
  useEffect(() => {
    function getSavedListings() {
      const data =
        RentalService.getFromLocalStorage<ListingDefaultType[]>(
          SAVED_LISTINGS_KEY,
        );
      if (!data) return;
      setListingsObj(data);
    }
    getSavedListings();
  }, [listingKey]);
  return (
    <div className="w-full py-10 sm:py-12">
      <section
        aria-labelledby="saved-listings-heading"
        className="rounded-2xl border border-[#c2c9d2] bg-[#e9edf2] p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8"
      >
        <h1
          id="saved-listings-heading"
          className="text-3xl font-semibold text-[#16324f] dark:text-white"
        >
          Saved listings
        </h1>
        <p className="mt-2 text-sm text-[#6b7280] dark:text-slate-300">
          Place to comparing listings
        </p>
        <div className="mt-6">
          <ListingBoxes boxData={listingsObj} />
          {listingsObj.length == 0 && (
            <div className="mt-3 flex flex-col min-h-52 items-center justify-center overflow-hidden rounded-xl border-2 border-dotted border-[#c2c9d2] bg-[#e9edf2] p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
              <Button
                type="button"
                to={"/listings"}
                variant="secondary"
                className="mb-2 rounded-lg px-4 py-2.5"
              >
                Add listing to saved
              </Button>
              <p className="text-[#6b7280] dark:text-slate-400">
                To save listing just click a heart icon in the top-right corner
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default SavedListings;
