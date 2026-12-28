import { useEffect, useState, useRef } from "react";
import { Menu, X, Search, Shuffle, Bookmark } from "lucide-react";
import "./Navbar.css";
import { useQuery } from "@tanstack/react-query";
import { createPortal } from "react-dom";

import {
  getAllGenre,
  getRandomAnime,
  SearchAnime,
} from "../../services/homeservice";
import type { Anime } from "../../types/anime";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
export default function Navbar() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [genreOpen, setGenreOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [animeList, setAnimeList] = useState<Anime[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLDivElement>(null);
  const searchResultsRef = useRef<HTMLDivElement>(null);

  const { data: genre } = useQuery({
    queryKey: ["genres"],
    queryFn: async () => {
      const response = await getAllGenre();
      return response.data;
    },
  });
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (
        !searchRef.current?.contains(target) &&
        !searchResultsRef.current?.contains(target)
      ) {
        setSearchOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setAnimeList([]);
      setLoading(false);
      setError("");
      return;
    }
    let cancelled = false;

    const timer = setTimeout(async () => {
      setLoading(true);
      setError("");

      try {
        const response = await SearchAnime(q);
        if (!cancelled) {
          setAnimeList(response.data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to search anime",
          );
          setAnimeList([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  const handleRandomAnime = async () => {
    try {
      const data = await getRandomAnime();
      const anime = data[0];

      if (!anime) {
        throw new Error("No random anime was returned");
      }

      navigate(`/anime/${anime.slug}`);
    } catch (error) {
      console.log("Failed to fetch:", error);
    }
  };

  return (
    <>
      <nav className="navbar">
        <button
          className="menu-btn"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
          aria-controls="primary-sidebar"
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
        <Link to="/" className="brand-logo" aria-label="9Anime home">
          <picture className="brand-logo-img">
            <source media="(max-width: 720px)" srcSet=" /yoruwavicon.png" />

            <img src="/yoruwavicon_big.png" alt="yaruwav" />
          </picture>
        </Link>

        <div className="navbar-links">
          <NavLink to="/" end aria-label="Home" title="Home">
            Home
          </NavLink>
          <span
            className={
              pathname.startsWith("/genre/")
                ? "browse-trigger active"
                : "browse-trigger"
            }
            aria-current={pathname.startsWith("/genre/") ? "page" : undefined}
          >
            Browse
          </span>
          <NavLink to="/news" aria-label="News" title="News">
            News
          </NavLink>
          <NavLink to="/community" aria-label="Community" title="Community">
            Community
          </NavLink>
        </div>

        <div className="navbar-actions">
          <div className="navbar-tools">
            <form className="search-field" onSubmit={(e) => e.preventDefault()}>
              <div
                ref={searchRef}
                className="search-container"
                onClick={() => setSearchOpen(true)}
              >
                <Search
                  className="search-field-icon"
                  size={18}
                  aria-hidden="true"
                />
                <p>Search anime...</p>
              </div>
            </form>
            <button
              className="search-btn"
              type="button"
              aria-label="Search anime"
              onClick={() => setSearchOpen(true)}
            >
              <Search size={20} />
            </button>
            <button
              type="button"
              onClick={handleRandomAnime}
              className="random-nav-btn"
              aria-label="Random anime"
              title="Random anime"
            >
              <Shuffle size={20} />
            </button>
            <Link className="saved-nav-btn" to={`/wishlist`}>
              <Bookmark size={20} />
            </Link>
          </div>
          <div className="profile">
            <img
              src="https://i.pinimg.com/736x/7a/4e/42/7a4e424c57f48b5656951de8bb249662.jpg"
              alt="Profile"
            />
          </div>
        </div>
      </nav>

      {searchOpen &&
        createPortal(
          <>
            <div className="search-results-backdrop" aria-hidden="true" />
            <div
              ref={searchResultsRef}
              className="search-results"
              id="anime-search-results"
              role="region"
              aria-label="Anime search results"
            >
              <header className="search-results-header">
                <div>
                  <h2 className="search-results-title">Search anime</h2>
                  <p className="search-results-subtitle">
                    Find your next show to watch.
                  </p>
                </div>
                <button
                  className="search-results-close"
                  type="button"
                  aria-label="Close search"
                  onClick={() => setSearchOpen(false)}
                >
                  <X size={20} />
                </button>
              </header>

              <label className="search-results-input">
                <Search size={18} aria-hidden="true" />
                <input
                  className="input-field"
                  type="search"
                  placeholder="Search anime..."
                  value={query}
                  autoFocus
                  onChange={(event) => {
                    const nextQuery = event.target.value;
                    setQuery(nextQuery);
                    setLoading(nextQuery.trim().length >= 2);
                    setError("");
                  }}
                />
              </label>

              <div className="search-results-list" aria-live="polite">
                {query.trim().length >= 2 && loading && (
                  <p className="search-results-message">Searching...</p>
                )}

                {!loading && error && (
                  <p className="search-results-message">{error}</p>
                )}

                {!loading && !error && query.trim().length < 2 && (
                  <p className="search-results-message">
                    Enter at least 2 characters to search.
                  </p>
                )}

                {!loading &&
                  !error &&
                  query.trim().length >= 2 &&
                  animeList.length === 0 && (
                    <p className="search-results-message">No anime found.</p>
                  )}

                {!loading &&
                  !error &&
                  query.trim().length >= 2 &&
                  animeList.map((anime) => (
                    <Link
                      key={anime.id}
                      className="search-result"
                      to={`/anime/${anime.slug}`}
                      onClick={() => setSearchOpen(false)}
                    >
                      <img src={anime.poster} alt="" />
                      <span className="search-result-details">
                        <span className="search-result-title">
                          {anime.title}
                        </span>
                        {anime.status && (
                          <span className="search-result-meta">
                            {anime.status}
                          </span>
                        )}
                      </span>
                    </Link>
                  ))}
              </div>
            </div>
          </>,
          document.body,
        )}

      <div
        className={`overlay ${menuOpen ? "show" : ""}`}
        onClick={() => setMenuOpen(false)}
      />

      <aside
        id="primary-sidebar"
        className={`sidebar ${menuOpen ? "open" : ""}`}
      >
        <div className="sidebar-brand">
          <div className="brand-logo-img-sidebar">
            <img src="/yoruwavicon_big.png" alt="9Anime" />
          </div>
          <button
            type="button"
            className="sidebar-close"
            onClick={() => setMenuOpen(false)}
            aria-label="Close menu"
          >
            <X size={22} />
          </button>
        </div>
        <NavLink to="/" end onClick={() => setMenuOpen(false)}>
          Home
        </NavLink>
        <div className="genre-menu">
          <button
            onClick={() => {
              setGenreOpen((prev) => !prev);
            }}
            className={
              pathname.startsWith("/genre/")
                ? "genre-trigger active"
                : "genre-trigger"
            }
            aria-expanded={genreOpen}
          >
            Browse
          </button>
          {genreOpen && (
            <div className="genre-list">
              {genre?.map((item) => (
                <Link
                  key={item.genre}
                  to={`/genre/${item.genre}`}
                  className="genre-btn"
                  onClick={() => setMenuOpen(false)}
                >
                  {item.genre}
                </Link>
              ))}
            </div>
          )}
        </div>
        <NavLink to="/community" onClick={() => setMenuOpen(false)}>
          Community
        </NavLink>
        <NavLink to="/news" onClick={() => setMenuOpen(false)}>
          News
        </NavLink>
        <button type="button" className="sidebar-library-btn">
          <Bookmark size={22} />
          <span>My library</span>
        </button>
      </aside>
    </>
  );
}
