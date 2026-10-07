import { useEffect, useRef, useState } from "react";

import { maxCardIds } from "~/lib/discovery/discovery-request";

import type { OrganizationSummary } from "~/lib/organizations/types";

function chunk<T>(items: T[], size: number) {
  return Array.from({ length: Math.ceil(items.length / size) }, (_, index) =>
    items.slice(index * size, index * size + size),
  );
}

/**
 * Card details (description, logos) for the given ids, fetched in batches of
 * 24 and kept for the page view. Seeded with the server-rendered cards.
 */
export function useDiscoveryCards({
  enabled,
  ids,
  initialCards,
  version,
}: {
  enabled: boolean;
  ids: string[];
  initialCards: OrganizationSummary[];
  version: number;
}) {
  const [cards, setCards] = useState(
    () => new Map(initialCards.map((card) => [card.id, card] as const)),
  );
  const requestedIds = useRef(new Set(initialCards.map((card) => card.id)));
  const idsKey = ids.join(",");

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const missingIds = idsKey.split(",").filter((id) => id && !requestedIds.current.has(id));

    for (const batch of chunk(missingIds, maxCardIds)) {
      for (const id of batch) {
        requestedIds.current.add(id);
      }

      const params = new URLSearchParams({ v: String(version), ids: batch.join(",") });

      fetch(`/api/discovery/cards?${params}`)
        .then((response) => {
          if (!response.ok) {
            throw new Error(`Discovery cards request failed: ${response.status}`);
          }

          return response.json() as Promise<{ cards: OrganizationSummary[] }>;
        })
        .then(({ cards: loadedCards }) => {
          setCards((current) => {
            const next = new Map(current);

            for (const card of loadedCards) {
              next.set(card.id, card);
            }

            return next;
          });
        })
        .catch(() => {
          // Let a later render retry these ids; rows render without details meanwhile.
          for (const id of batch) {
            requestedIds.current.delete(id);
          }
        });
    }
  }, [enabled, idsKey, version]);

  return cards;
}
