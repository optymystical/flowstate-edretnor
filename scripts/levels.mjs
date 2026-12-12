// Foundry v14 scenes have Levels, and a token sits on one. An imported scene's level gets a fresh id, while a token made with
// getTokenDocument defaults to "defaultLevel0000": on a scene without that level the token exists but is never drawn. Every token the
// module creates goes on the scene's own first level.
/** The id of the level new tokens go on: the scene's initial level, else its first. */
export const levelOf = scene => scene?.initialLevel?.id ?? scene?.levels?.contents?.[0]?.id ?? null;
/** Token data for a scene: `level` set to that scene's level (left alone on a Foundry without Levels). */
export function onLevel(data, scene) { const l = levelOf(scene); if (l) data.level = l; return data; }
/** Whether a token sits on a level its scene doesn't have (so it can't be seen). */
export const offLevel = (token, scene) => !!(levelOf(scene) && token?._source?.level && !scene.levels?.has?.(token._source.level));
