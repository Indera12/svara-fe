import { CATEGORIES } from "../outfit/data.js";

export const EDITS = Object.freeze([
  {
    id: "after-hours",
    number: "01",
    name: "After hours",
    mood: "A little drama. All you.",
    occasion: "Evening",
    color: "#e6dfd1",
    look: { dress: 1, bag: 11, acc: 3, shoes: 12 },
  },
  {
    id: "slow-sunday",
    number: "02",
    name: "Slow Sunday",
    mood: "Nowhere to rush. Everywhere to go.",
    occasion: "Everyday",
    color: "#e5e8df",
    look: { dress: 3, bag: 2, acc: 0, shoes: 3 },
  },
  {
    id: "garden-party",
    number: "03",
    name: "In full bloom",
    mood: "For a day that calls for colour.",
    occasion: "Occasion",
    color: "#e1e8ea",
    look: { dress: 2, bag: 4, acc: 2, shoes: 9 },
  },
  {
    id: "golden-hour",
    number: "04",
    name: "Golden hour",
    mood: "Chasing the last of the light.",
    occasion: "Getaway",
    color: "#e9e3cd",
    look: { dress: 5, bag: 8, acc: 5, shoes: 10 },
  },
]);
export const SAVED_EDITS_KEY = "svara-personal-edits-v1";
export const validLook = (look) =>
  !!look &&
  CATEGORIES.every(
    (c) => Number.isInteger(look[c.key]) && !!c.options[look[c.key]],
  );
export const copyLook = (look) =>
  Object.fromEntries(
    CATEGORIES.map((c) => [
      c.key,
      Number.isInteger(look?.[c.key]) && c.options[look[c.key]]
        ? look[c.key]
        : 0,
    ]),
  );
export function readSavedEdits() {
  try {
    const value = JSON.parse(localStorage.getItem(SAVED_EDITS_KEY));
    return Array.isArray(value)
      ? value
          .filter(
            (x) =>
              typeof x?.id === "string" &&
              typeof x?.name === "string" &&
              validLook(x.look),
          )
          .slice(0, 24)
      : [];
  } catch {
    return [];
  }
}
