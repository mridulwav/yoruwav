import { getLocalData, setLocalData } from "./localstorage";

const WATCHED_STORAGE_KEY = "watched";

export function setWatchedEpisode(episodeId: number): void {
  const watchedIds = getWatchedEpisodes();
  const filtered = watchedIds.filter((id) => id !== episodeId);

  setLocalData(WATCHED_STORAGE_KEY, [episodeId, ...filtered]);
}

export function getWatchedEpisodes(): number[] {
  const watchedIds = getLocalData<unknown>(WATCHED_STORAGE_KEY, []);

  if (!Array.isArray(watchedIds)) return [];

  return watchedIds.filter(
    (id): id is number => typeof id === "number" && Number.isInteger(id),
  );
}
