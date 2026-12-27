import { useState } from "react";
import {
  type AnimeHistory,
  getRecentlyViewed,
} from "../../services/recentlyViewedService";
import { Link } from "react-router-dom";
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
          <Link
            key={anime.id}
            to={`/anime/${anime.slug}`}
            className="recently-viewed-card"
            aria-label={`Continue watching ${anime.title}`}
          >
            <div className="recently-viewed-title">
              <span>{anime.title}</span>
            </div>
            <div className="poster-wrapper">
              <img
                className="recently-poster"
                src={anime.poster}
                alt=""
                loading="lazy"
              />

              <div className="poster-shadow" aria-hidden="true" />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
