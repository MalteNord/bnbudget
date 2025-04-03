import { useEffect, useState } from "react";

export function useIsLg() {
  const [isLg, setIsLg] = useState(false);

  useEffect(() => {
    const checkSize = () => {
      setIsLg(window.matchMedia("(max-width: 1024px)").matches);
    };

    checkSize();
    window.addEventListener("resize", checkSize);
    return () => window.removeEventListener("resize", checkSize);
  }, []);

  return isLg;
}
