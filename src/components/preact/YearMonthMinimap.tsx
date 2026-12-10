import { gsap } from "gsap";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import type { GroupedPosts } from "./BlogContainer.tsx";
import { monthNameOfKey } from "@/utils/monthName";

interface YearMonthMinimapProps {
  groupedPosts: GroupedPosts;
  locale?: string;
}

gsap.registerPlugin(ScrollToPlugin);

export default function YearMonthMinimap({
  groupedPosts,
  locale,
}: YearMonthMinimapProps) {
  const handleJump = (sectionId: string) => {
    gsap.to(window, {
      duration: 0.5,
      scrollTo: { y: `#${sectionId}`, offsetY: 150 },
      ease: "power2.out",
    });
  };

  return (
    <ul class="minimap">
      {Object.keys(groupedPosts)
        .sort((a: string, b: string) => Number(b) - Number(a))
        .map((year: string) => (
          <li key={year} class="minimap__year">
            <p class="minimap__year-title">{year}</p>
            <ul class="minimap__months">
              {Object.keys(groupedPosts[year])
                .sort()
                .map((key: string) => (
                  <li key={key}>
                    <button type="button" onClick={() => handleJump(key)}>
                      {monthNameOfKey(key, locale)} {year}
                    </button>
                  </li>
                ))}
            </ul>
          </li>
        ))}
    </ul>
  );
}
