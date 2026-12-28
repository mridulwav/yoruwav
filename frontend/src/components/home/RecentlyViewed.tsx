import { useState } from "react";
import {
  type AnimeHistory,
  getRecentlyViewed,
} from "../../services/recentlyViewedService";
import AnimeCard from "../shared/AnimeCard";
import "./RecentlyViewed.css";

export default function RecentlyViewedSection() {
  const [recentlyViewList] = useState<AnimeHistory[]>(() =>
    getRecentlyViewed(),
  );

  if (recentlyViewList.length === 0) return null;

  return (
    <section className="recently-viewed" aria-labelledby="recently-viewed-title">
      <h2 id="recently-viewed-title">Jump Back To</h2>

      <div className="recently-viewed-grid">
        {recentlyViewList.map((anime) => (
          <AnimeCard key={anime.id} {...anime} />
        ))}
      </div>
    </section>
  );
}
