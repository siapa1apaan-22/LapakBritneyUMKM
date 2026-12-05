import { useEffect, useState } from "react";

// true jika lebar layar cocok dengan query, mis. "(min-width: 1280px)".
export const useMediaQuery = (query) => {
  const [cocok, setCocok] = useState(() => (typeof window !== "undefined" ? window.matchMedia(query).matches : false));

  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = () => setCocok(mql.matches);
    onChange();
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, [query]);

  return cocok;
};
