import "./App.css";
import { useEffect, useState } from "react";
import { Route, Routes } from "react-router-dom";

import ShortcutBoxes from "./components/common/ShortcutBoxes";
import RequireAuth from "./components/common/RequireAuth";
import Footer from "./components/home/Footer";
import Header from "./components/home/Header";
import HomePage from "./pages/Homepage";

import UpdateUserPage from "./pages/UpdateUserPage";
import CreateListing from "./pages/listings/CreateListingPage";
import EditRentalPage from "./pages/listings/EditListingPage";
import RentalsDetailPage from "./pages/listings/ListingDetailPage";
import ListingsPage from "./pages/listings/ListingsPage";
import MyListingPage from "./pages/listings/MyListingsPage";
import SavedListings from "./pages/listings/SavedListings";
import PasswordChangePage from "./pages/static_pages/PasswordChangePage";
import ThanksPage from "./pages/static_pages/ThanksPage";

import {
  FAVOURITE_LISTINGS_KEY,
  MAX_SAVED_LISTINGS,
  VIEWED_LISTINGS_KEY,
} from "./services/RentalService";

// Import Swiper styles
import "swiper/css";
import "swiper/css/effect-fade";
import "swiper/css/navigation";
import "swiper/css/pagination";

function App() {
  const [isDarkMode, setIsDarkMode] = useState(
    () => window.localStorage.getItem("theme") === "dark",
  );

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDarkMode);
    document.documentElement.style.colorScheme = isDarkMode ? "dark" : "light";
    window.localStorage.setItem("theme", isDarkMode ? "dark" : "light");
  }, [isDarkMode]);
  return (
    <div className="min-h-screen bg-[#dfe3e9] text-[#1f2937] dark:bg-slate-950 dark:text-slate-100">
      <Header isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} />

      <main className="mx-auto w-[min(90%,1440px)]">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route
            path="/activate-account/:uidb64/:token"
            element={<ThanksPage />}
          />
          <Route path="/verify-email/:uidb64/:token" element={<ThanksPage />} />
          <Route
            path="/password-reset/:uidb64/:token"
            element={<PasswordChangePage />}
          />
          <Route path="/rental-detail/:pk" element={<RentalsDetailPage />} />
          <Route element={<RequireAuth />}>
            <Route path="/profile/edit" element={<UpdateUserPage />} />
            <Route path="/listing-create" element={<CreateListing />} />
            <Route path="/my-listings" element={<MyListingPage />} />
            <Route path="/rental-edit/:pk" element={<EditRentalPage />} />
            <Route
              path="/saved"
              element={
                <SavedListings
                  maxListingNumber={MAX_SAVED_LISTINGS}
                  listingKey={FAVOURITE_LISTINGS_KEY}
                />
              }
            />
          </Route>
          <Route path="/listings" element={<ListingsPage />} />
        </Routes>

        <ShortcutBoxes mode="viewed" listingKey={VIEWED_LISTINGS_KEY} />
      </main>

      <Footer />
    </div>
  );
}

export default App;
