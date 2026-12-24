import { z } from "zod";

/**
 * Maximum title length in characters (data-model.md Task.title).
 * @spec US1, FR-003 (Tasks T043)
 */
export const MAX_TITLE_LENGTH = 200;

/**
 * Length in user-perceived characters (code points), so an emoji counts as one.
 * @spec US1, FR-003 (Tasks T043)
 */
export function titleLength(text: string): number {
  return Array.from(text).length;
}

/**
 * Canonical rule for a stored title: already trimmed, 1–200 characters.
 * @spec US1, FR-002, FR-003, FR-014 (Tasks T043, T087)
 */
export const TitleSchema = z
  .string()
  .refine((title) => title === title.trim(), { error: "Title must be trimmed" })
  .refine((title) => titleLength(title) >= 1, { error: "Title must not be empty" })
  .refine((title) => titleLength(title) <= MAX_TITLE_LENGTH, {
    error: `Title must be at most ${MAX_TITLE_LENGTH.toString()} characters`,
  });

const ValidTitleSchema = TitleSchema.brand<"ValidTitle">();

/**
 * A title that has passed validateTitle; only obtainable through validation.
 * @spec US1, FR-002, FR-003 (Tasks T043)
 */
export type ValidTitle = z.infer<typeof ValidTitleSchema>;

/**
 * Why a title was rejected: empty after trimming, or over 200 characters.
 * @spec US1, FR-002, FR-003 (Tasks T043)
 */
export type TitleError = "empty" | "too-long";

/**
 * Result of validateTitle: the branded title, or why it was rejected.
 * @spec US1, FR-002, FR-003 (Tasks T043)
 */
export type TitleValidation = { ok: true; title: ValidTitle } | { ok: false; error: TitleError };

/**
 * Validates raw input per data-model.md "Title input" (trim, then 1–200 characters).
 * @spec US1, FR-002, FR-003, FR-014 (Tasks T043)
 */
export function validateTitle(raw: string): TitleValidation {
  const trimmed = raw.trim();
  const parsed = ValidTitleSchema.safeParse(trimmed);
  if (parsed.success) return { ok: true, title: parsed.data };
  return { ok: false, error: titleLength(trimmed) === 0 ? "empty" : "too-long" };
}
