/**
 * Identity comparison for pinned FAK §§4.1–4.2. Bare identity text is
 * opaque. Percent decoding belongs only to the typed address grammar.
 */

const descriptor = "[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*";
const identifier = new RegExp(`^${descriptor}\\.([\\s\\S]+)(?![\\s\\S])`, "u");
const addressPart = new RegExp(`^([A-Za-z]+)\\.${descriptor}\\.((?:[A-Za-z0-9._~-]|%[A-Fa-f0-9]{2})+)(?![\\s\\S])`, "u");

/** Return the scalar sequence after the first period of a valid bare ID. */
export function identity(value: unknown): string | undefined {
  return typeof value === "string" && value.isWellFormed() ? identifier.exec(value)?.[1] : undefined;
}

/**
 * Check the whole typed route before decoding. Decode all identities
 * exactly once, including the base and optional registry components, so an
 * invalid UTF-8 escape elsewhere does not masquerade as a usable address.
 */
export function addressedUnit(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const pieces = value.split("/");
  const roles = pieces.length === 3 ? ["registry", "base", "unit"] : ["base", "unit"];
  if (pieces.length !== roles.length) return undefined;
  const matches = pieces.map((piece) => addressPart.exec(piece));
  if (!matches.every((match, index) => match?.[1]?.toLowerCase() === roles[index])) return undefined;
  try {
    const decoded = matches.map((match) => decodeURIComponent(match![2]!));
    return decoded.at(-1);
  } catch (error) {
    if (error instanceof URIError) return undefined;
    throw error;
  }
}
