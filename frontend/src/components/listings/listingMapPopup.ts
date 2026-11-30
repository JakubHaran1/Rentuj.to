import type { ListingDefaultType } from "../../types/propertyTypes";

type PopupListing = Pick<
  ListingDefaultType,
  "title" | "city" | "price" | "description" | "filters"
>;

export function createListingMapPopup(listing: PopupListing, listingUrl?: string) {
  const popup = document.createElement("div");
  popup.className = "pop-up-body";

  const header = document.createElement("div");
  header.className = "pop-up-section";
  const title = document.createElement("strong");
  title.textContent = listing.title || listing.city;
  const city = document.createElement("p");
  city.className = "pop-up-city";
  city.textContent = listing.city;
  header.append(title, city);
  popup.append(header);

  if (listing.description?.trim()) {
    const description = document.createElement("p");
    description.className = "pop-up-section pop-up-description";
    description.textContent = listing.description;
    popup.append(description);
  }

  const activeFilters = listing.filters.filter((filter) => filter.value !== 0);
  if (activeFilters.length) {
    const filters = document.createElement("div");
    filters.className = "pop-up-section pop-up-filters";
    for (const filter of activeFilters) {
      const badge = document.createElement("span");
      badge.className = "pop-up-filter";
      badge.textContent = filter.value === -1 ? `No ${filter.name}` : filter.name;
      filters.append(badge);
    }
    popup.append(filters);
  }

  const footer = document.createElement("div");
  footer.className = "pop-up-section";
  const price = document.createElement("p");
  price.className = "pop-up-price";
  price.textContent = `${listing.price} PLN`;
  footer.append(price);
  if (listingUrl) {
    const link = document.createElement("a");
    link.href = listingUrl;
    link.textContent = "View listing";
    footer.append(link);
  }
  popup.append(footer);

  return popup;
}
