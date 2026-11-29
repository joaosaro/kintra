import { useHydrated } from "~/lib/utils/use-hydrated";

import { cities, serverRenderedCities } from "./cities";

/**
 * Cities for a server-rendered picker. Matches the server list on the first
 * render, then adds test cities turned on in this browser through localStorage.
 */
export function useCityOptions() {
  return useHydrated() ? cities : serverRenderedCities;
}
