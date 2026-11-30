import { useEffect, useRef, useState } from "react";

function useOnClickOutside() {
  const subMenu = useRef<HTMLDivElement>(null);
  const [openMenu, setOpenMenu] = useState<
    "signin" | "signup" | "account" | null
  >(null);
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (e?.target instanceof Node && !subMenu.current?.contains(e.target))
        setOpenMenu(null);
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, [setOpenMenu]);
  return {
    subMenu,
    openMenu,
    setOpenMenu,
  };
}

export default useOnClickOutside;
