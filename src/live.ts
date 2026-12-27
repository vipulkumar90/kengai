/** Shared between the interface and the 3D scene without re-rendering: which keys are down, and how close the yokai are. */
export const live = { pressed: new Set<string>(), spirit: 0, open: 0, target: 0 };
