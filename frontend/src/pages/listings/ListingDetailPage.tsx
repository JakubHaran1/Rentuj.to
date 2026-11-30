import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import {
  SAVED_IDS_KEY,
  SAVED_LISTINGS_KEY,
  MAX_SAVED_LISTINGS,
  MAX_VIEWED_LISTINGS,
  VIEWED_IDS_KEY,
  VIEWED_LISTINGS_KEY,
  RentalService,
} from "../../services/RentalService";

import { AxiosError } from "axios";
import { handleDrfGetError } from "../../services/helpers";
import ErrorMessage from "../../components/common/forms/ErrorMessage";

import type { ListingDefaultType } from "../../types/propertyTypes";
import Button from "../../components/common/forms/Button";
import { useUserContext } from "../../components/context/UserContext";
import Slider from "../../components/galleryComponent/Slider";
import ListingMap from "../../components/listings/ListingMap";
import FakeMap from "../../components/common/FakeMap";

function RentalsDetailPage() {
  const { pk } = useParams();
  const [rentalError, setRentalError] = useState("");
  const { user, authStatus } = useUserContext();
  const [rentalOffert, setRentalOffert] = useState<ListingDefaultType | null>(
    null,
  );
  const [isSaved, setIsSaved] = useState<boolean>(false);
  const recordedViewedListing = useRef<number | null>(null);

  useEffect(() => {
    let isCurrent = true;

    async function handleGetListingDetail() {
      try {
        if (!pk) throw new AxiosError("No rental identifier");
        const resp = await RentalService.getListingDetail(pk);

        if (!isCurrent) return;
        setRentalError("");
        setRentalOffert(resp);
        const savedIds =
          RentalService.getFromLocalStorage<number[]>(SAVED_IDS_KEY) ?? [];
        setIsSaved(savedIds.includes(Number(pk)));
      } catch (error: unknown) {
        if (!isCurrent) return;
        setRentalOffert(null);
        handleDrfGetError(error, setRentalError);
      }
    }

    recordedViewedListing.current = null;
    handleGetListingDetail();

    return () => {
      isCurrent = false;
    };
  }, [pk]);

  useEffect(() => {
    const currentListingId = Number(pk);

    if (
      !rentalOffert ||
      rentalOffert.pk !== currentListingId ||
      authStatus === "loading" ||
      rentalOffert.owner.pk === user?.pk ||
      recordedViewedListing.current === currentListingId
    )
      return;

    RentalService.saveListingLocalStorage(
      rentalOffert,
      VIEWED_LISTINGS_KEY,
      VIEWED_IDS_KEY,
      MAX_VIEWED_LISTINGS,
      "replace",
    );
    recordedViewedListing.current = currentListingId;
  }, [authStatus, pk, rentalOffert, user?.pk]);

  const details = rentalOffert;
  const handleSaveBtn = (
    event: React.MouseEvent<HTMLButtonElement>,
    rentalOffert: ListingDefaultType,
  ) => {
    event.preventDefault();
    RentalService.saveListingLocalStorage(
      rentalOffert,
      SAVED_LISTINGS_KEY,
      SAVED_IDS_KEY,
      MAX_SAVED_LISTINGS,
    );
    const savedIds =
      RentalService.getFromLocalStorage<number[]>(SAVED_IDS_KEY) ?? [];
    setIsSaved(savedIds.includes(rentalOffert.pk));
  };

  return (
    <section className="mt-10">
      {rentalError ? (
        <div
          className=" overflow-hidden
        rounded-2xl border border-[#c2c9d2] bg-white
        dark:bg-slate-900 dark:border-slate-800"
        >
          <h2
            className=" text-2xl md:text-3xl font-semibold
            tracking-tight text-[#16324f] my-4 ms-2 dark:text-white"
          >
            {rentalError}
          </h2>
          <ErrorMessage />
        </div>
      ) : !rentalOffert ? (
        <p className="text-sm text-[#6b7280] dark:text-slate-400">Loading...</p>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#c2c9d2] bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col md:min-h-[320px] md:flex-row">
            <div className="h-64 w-full shrink-0 md:h-auto md:w-[42%] md:self-stretch">
              {rentalOffert.apartment_photos.length ? (
                <Slider imgs={rentalOffert.apartment_photos} />
              ) : (
                <div className="flex h-64 w-full items-center justify-center bg-slate-200 text-sm text-[#6b7280] dark:bg-slate-800 dark:text-slate-400 md:h-full">
                  No image available
                </div>
              )}
            </div>
            <div className="flex min-w-0 flex-1 flex-col p-3 md:p-6">
              {user && (
                <button
                  className="cursor-pointer self-end p-0"
                  onClick={(event) => handleSaveBtn(event, rentalOffert)}
                >
                  {isSaved ? (
                    <i className="fa-solid fa-heart text-[#16324f] dark:text-white"></i>
                  ) : (
                    <i className="fa-regular fa-heart text-[#16324f] dark:text-white"></i>
                  )}
                </button>
              )}

              <span className="text-sm text-gray-500">
                {rentalOffert.street} {rentalOffert.home_number},{" "}
                {rentalOffert.city}
              </span>

              <h2 className="mt-4 text-2xl font-semibold tracking-tight text-[#16324f] dark:text-white md:text-3xl">
                {rentalOffert.title}
              </h2>
              {details?.description && (
                <p className="mt-5 border-t border-gray-200 pt-5 text-sm leading-5 text-[#6b7280] dark:border-slate-700 dark:text-slate-300">
                  {details.description}
                </p>
              )}
            </div>
          </div>

          <div className="border-t border-gray-200 p-3 dark:border-slate-700 md:p-6">
            <div>
              <h3 className="mb-3 text-sm font-semibold text-[#16324f] dark:text-white">
                Property features
              </h3>

              <div className="flex flex-wrap gap-2">
                {rentalOffert.filters.map((filter) => (
                  <span
                    key={filter.pk}
                    className="rounded-full border border-[#c2c9d2] bg-[#e9edf2] px-3 py-2 text-xs font-medium text-[#16324f] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    {filter.name}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-5 flex flex-col items-start justify-between border-t border-gray-200 pt-5 dark:border-slate-700 min-[385px]:flex-row min-[385px]:items-center">
              <div>
                <p className="text-xs text-gray-500">Monthly rent</p>
                <p className="text-2xl font-semibold text-[#2e8b57]">
                  {rentalOffert.price} PLN
                </p>
              </div>
              <Button
                className="mt-5 rounded-lg px-4 py-2.5 min-[385px]:mt-0"
                type="button"
                variant="primary"
              >
                Send a message to owner
              </Button>
            </div>
          </div>
        </div>
      )}
      <div
        className="mt-5 overflow-hidden
        rounded-2xl border border-[#c2c9d2] bg-white
        dark:bg-slate-900 dark:border-slate-800"
      >
        {rentalOffert?.latitude && rentalOffert.longitude ? (
          <ListingMap listing={rentalOffert} />
        ) : (
          <FakeMap overlayText="We can not find coords for this rental" />
        )}
      </div>
    </section>
  );
}

export default RentalsDetailPage;
