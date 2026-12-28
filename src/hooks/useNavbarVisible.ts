import { useEffect, useState } from "react";
import { SECTIONS } from "../data/sections";

/** Close enough to the top of a section to count as "arrived". */
const NEAR_PX = 90;

/** The menu leaves while reading down, and is back on the way up or at the top of a section. */
export function useNavbarVisible() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const moved = y - last;
      const arrived = SECTIONS.some(({ id }) => {
        const top = document.getElementById(id)?.getBoundingClientRect().top;
        return top !== undefined && Math.abs(top) < NEAR_PX;
      });
      if (arrived || y < NEAR_PX) setVisible(true);
      else if (Math.abs(moved) > 2) setVisible(moved < 0);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return visible;
}
