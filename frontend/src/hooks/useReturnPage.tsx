import { useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";

export const useReturnPage = () => {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const currentPage = location.pathname + location.search;
    const previousPage = localStorage.getItem("previousPage");

    if (previousPage && currentPage !== previousPage) {
      localStorage.setItem("returnPage", previousPage);
    }

    localStorage.setItem("previousPage", currentPage);
  }, [location.pathname, location.search]);

  const goBack = () => {
    const returnPage = localStorage.getItem("returnPage");
    if (!returnPage) return;
    navigate(returnPage);
  };

  return { goBack };
};
