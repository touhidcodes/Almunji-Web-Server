import { z } from "zod";

// Helper to strip null values from Zod schemas
const stripNulls = <T extends z.ZodTypeAny>(schema: T) =>
  schema.transform((val) => {
    if (typeof val === "object" && val !== null) {
      const result: any = {};
      for (const key in val) {
        if (val[key] !== null) {
          result[key] = val[key];
        }
      }
      return result;
    }
    return val;
  });

// Schema for dictionary words upload
const dictionaryWordsUploadSchema = z.array(
  z.object({
    persianWord: z.string({ required_error: "Persian word is required" }),
    transliteration: z.string().optional(),
    banglaMeaning: z.string({ required_error: "Bangla meaning is required" }),
    englishMeaning: z.string().optional(),
    exampleFA: z.string().optional(),
    exampleEN: z.string().optional(),
    exampleBN: z.string().optional(),
  })
);

// Schema for general ayahs upload
const ayahsUploadSchema = z.array(
  z.object({
    surahId: z.string({ required_error: "Surah ID is required" }),
    paraId: z.string({ required_error: "Para ID is required" }),
    number: z.number({ required_error: "Ayah number is required" }),
    arabic: z.string({ required_error: "Arabic text is required" }),
    transliteration: z.string().optional().nullable().transform((v) => v ?? undefined),
    bangla: z.string().optional().nullable().transform((v) => v ?? undefined),
    english: z.string().optional().nullable().transform((v) => v ?? undefined),
  })
);

// Schema for surah ayahs upload (from JSON file)
const surahAyahsUploadSchema = z.array(
  z.object({
    surahId: z.string({ required_error: "Surah ID is required" }),
    paraId: z.string({ required_error: "Para ID is required" }),
    number: z.number({ required_error: "Ayah number is required" }),
    arabic: z.string({ required_error: "Arabic text is required" }),
    transliteration: z.string().optional().nullable().transform((v) => v ?? undefined),
    bangla: z.string().optional().nullable().transform((v) => v ?? undefined),
    english: z.string().optional().nullable().transform((v) => v ?? undefined),
    isDeleted: z.boolean().optional().nullable().transform((v) => v ?? false),
  })
);

// Schema for ayahs with tafsir upload
const tafsirUploadSchema = z.object({
  heading: z.string().optional().nullable().transform((v) => v ?? undefined),
  summaryBn: z.string().optional().nullable().transform((v) => v ?? undefined),
  summaryEn: z.string().optional().nullable().transform((v) => v ?? undefined),
  detailBn: z.string().optional().nullable().transform((v) => v ?? undefined),
  detailEn: z.string().optional().nullable().transform((v) => v ?? undefined),
  scholar: z.string().optional().nullable().transform((v) => v ?? undefined),
  reference: z.string().optional().nullable().transform((v) => v ?? undefined),
  tags: z.array(z.string()).optional().nullable().transform((v) => v ?? undefined),
});

const ayahsAndTafsirUploadSchema = z.array(
  z.object({
    surahId: z.string({ required_error: "Surah ID is required" }),
    paraId: z.string({ required_error: "Para ID is required" }),
    number: z.number({ required_error: "Ayah number is required" }),
    arabic: z.string({ required_error: "Arabic text is required" }),
    transliteration: z.string().optional().nullable().transform((v) => v ?? undefined),
    bangla: z.string().optional().nullable().transform((v) => v ?? undefined),
    english: z.string().optional().nullable().transform((v) => v ?? undefined),
    tafsir: tafsirUploadSchema.optional().nullable().transform((v) => v ?? undefined),
  })
);

export const uploadValidationSchema = {
  dictionaryWordsUploadSchema,
  ayahsUploadSchema,
  surahAyahsUploadSchema,
  ayahsAndTafsirUploadSchema,
};
