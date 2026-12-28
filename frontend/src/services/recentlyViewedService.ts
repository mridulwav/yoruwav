import { getLocalData, setLocalData } from "./localstorage";
import type { AnimeDetailStruct } from "../types/anime";

export type AnimeHistory = AnimeDetailStruct;

const KEY = "recentlyViewed";
export function setRecentlyViewed(anime: AnimeHistory) {
  const recent = getLocalData<AnimeHistory[]>(KEY, []);

  //Remove Duplicates
  const filtered = recent.filter((item) => item.id !== anime.id);

  const updated = [anime, ...filtered].slice(0, 20);
  setLocalData(KEY, updated);
}

export function getRecentlyViewed(): AnimeHistory[] {
  return getLocalData<AnimeHistory[]>(KEY, []);
}
