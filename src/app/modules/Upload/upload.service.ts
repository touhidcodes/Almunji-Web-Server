import { Ayah, Dictionary, Tafsir } from "@/generated/prisma/client";
import httpStatus from "http-status";
import APIError from "@/errors/APIError";
import prisma from "@/utils/prisma";
import { TCreatedAyah, TCreatedWord } from "./upload.interface";

// Helper to remove null values from object
const removeNulls = <T extends Record<string, any>>(obj: T): Partial<T> => {
  const result = {} as Partial<T>;
  for (const key in obj) {
    if (obj[key] !== null && obj[key] !== undefined) {
      result[key] = obj[key];
    }
  }
  return result;
};

// Service to upload dictionary words from a JSON file
const uploadWordsFromFiles = async (data: Partial<Dictionary>[]) => {
  if (!Array.isArray(data)) {
    throw new APIError(httpStatus.BAD_REQUEST, "Invalid file format!");
  }

  const createdWords: TCreatedWord[] = [];
  const existingWords: string[] = [];

  for (const wordData of data) {
    const {
      persianWord,
      banglaMeaning = "-",
      transliteration = "-",
    } = wordData;

    // Skip if word is not provided
    if (
      !persianWord ||
      typeof persianWord !== "string" ||
      persianWord.trim() === ""
    ) {
      continue;
    }

    // Check if word already exists
    const existingWord = await prisma.dictionary.findUnique({
      where: { persianWord },
    });

    if (existingWord) {
      existingWords.push(persianWord);
      continue;
    }

    // Create new dictionary entry
    const newWord = await prisma.dictionary.create({
      data: { persianWord, banglaMeaning, transliteration },
      select: {
        id: true,
        persianWord: true,
        banglaMeaning: true,
        transliteration: true,
      },
    });
    createdWords.push(newWord);
  }

  return { createdWords, existingWords };
};

// Service for upload ayahs for a surah from json file
const uploadAyahsFromFiles = async (data: Partial<Ayah>[]) => {
  if (!Array.isArray(data)) {
    throw new APIError(httpStatus.BAD_REQUEST, "Invalid file format!");
  }

  const createdAyahs: TCreatedAyah[] = [];
  const existingAyahs: string[] = [];

  for (const ayahData of data) {
    const {
      surahId,
      paraId,
      number,
      arabic,
      transliteration = null,
      bangla = null,
      english = null,
    } = ayahData;

    // validation
    if (!surahId || !paraId || typeof number !== "number" || !arabic) {
      continue;
    }

    // UNIQUE CHECK (matches schema)
    const exists = await prisma.ayah.findUnique({
      where: {
        surahId_paraId_number: {
          surahId,
          paraId,
          number,
        },
      },
    });

    if (exists) {
      existingAyahs.push(`${surahId}:${paraId}:${number}`);
      continue;
    }

    const newAyah = await prisma.ayah.create({
      data: {
        surahId,
        paraId,
        number,
        arabic,
        transliteration: transliteration ?? undefined,
        bangla: bangla ?? undefined,
        english: english ?? undefined,
      },
      select: {
        id: true,
        surahId: true,
        paraId: true,
        number: true,
        arabic: true,
        transliteration: true,
        bangla: true,
        english: true,
      },
    });

    createdAyahs.push(newAyah);
  }

  return {
    createdAyahs,
    existingAyahs,
  };
};

// Service for upload ayahs for a specific surah from json file
const uploadSurahAyahsFromFiles = async (
  surahId: string,
  paraId: string,
  data: Array<{
    number: number;
    arabic: string;
    transliteration?: string | null;
    bangla?: string | null;
    english?: string | null;
    isDeleted?: boolean;
  }>
) => {
  if (!Array.isArray(data)) {
    throw new APIError(httpStatus.BAD_REQUEST, "Invalid file format!");
  }

  const createdAyahs: TCreatedAyah[] = [];
  const existingAyahs: string[] = [];

  for (const ayahData of data) {
    const { number, arabic, transliteration = null, bangla = null, english = null } = ayahData;

    if (!number || !arabic) {
      continue;
    }

    const exists = await prisma.ayah.findUnique({
      where: {
        surahId_paraId_number: {
          surahId,
          paraId,
          number,
        },
      },
    });

    if (exists) {
      existingAyahs.push(`${surahId}:${paraId}:${number}`);
      continue;
    }

    const newAyah = await prisma.ayah.create({
      data: {
        surahId,
        paraId,
        number,
        arabic,
        transliteration: transliteration ?? undefined,
        bangla: bangla ?? undefined,
        english: english ?? undefined,
        isDeleted: ayahData.isDeleted ?? false,
      },
      select: {
        id: true,
        surahId: true,
        paraId: true,
        number: true,
        arabic: true,
        transliteration: true,
        bangla: true,
        english: true,
      },
    });

    createdAyahs.push(newAyah);
  }

  return {
    createdAyahs,
    existingAyahs,
  };
};

// Service for upload ayahs with tafsir from json file
const uploadAyahsAndTafsirFromFiles = async (
  data: Array<Partial<Ayah> & { tafsir?: Partial<Tafsir> }>
) => {
  if (!Array.isArray(data)) {
    throw new APIError(httpStatus.BAD_REQUEST, "Invalid file format!");
  }

  const createdAyahs: TCreatedAyah[] = [];
  const existingAyahs: string[] = [];
  const createdTafsirs: Array<{ ayahId: string }> = [];
  const existingTafsirs: string[] = [];

  for (const ayahData of data) {
    const {
      surahId,
      paraId,
      number,
      arabic,
      transliteration = null,
      bangla = null,
      english = null,
      tafsir: tafsirData,
    } = ayahData;

    // validation
    if (!surahId || !paraId || typeof number !== "number" || !arabic) {
      continue;
    }

    // UNIQUE CHECK (matches schema)
    const exists = await prisma.ayah.findUnique({
      where: {
        surahId_paraId_number: {
          surahId,
          paraId,
          number,
        },
      },
    });

    if (exists) {
      existingAyahs.push(`${surahId}:${paraId}:${number}`);

      // Check if tafsir exists for existing ayah
      if (tafsirData) {
        const tafsirExists = await prisma.tafsir.findUnique({
          where: { ayahId: exists.id },
        });

        if (tafsirExists) {
          existingTafsirs.push(exists.id);
        } else {
          const {
            heading,
            summaryBn,
            summaryEn,
            detailBn,
            detailEn,
            scholar,
            reference,
            tags,
          } = tafsirData;

          const tafsirDataObj: any = { ayahId: exists.id };
          if (heading !== null && heading !== undefined) tafsirDataObj.heading = heading;
          if (summaryBn !== null && summaryBn !== undefined) tafsirDataObj.summaryBn = summaryBn;
          if (summaryEn !== null && summaryEn !== undefined) tafsirDataObj.summaryEn = summaryEn;
          if (detailBn !== null && detailBn !== undefined) tafsirDataObj.detailBn = detailBn;
          if (detailEn !== null && detailEn !== undefined) tafsirDataObj.detailEn = detailEn;
          if (scholar !== null && scholar !== undefined) tafsirDataObj.scholar = scholar;
          if (reference !== null && reference !== undefined) tafsirDataObj.reference = reference;
          if (tags !== null && tags !== undefined) tafsirDataObj.tags = tags;

          await prisma.tafsir.create({
            data: tafsirDataObj,
          });
          createdTafsirs.push({ ayahId: exists.id });
        }
      }
      continue;
    }

    const newAyah = await prisma.ayah.create({
      data: {
        surahId,
        paraId,
        number,
        arabic,
        transliteration: transliteration ?? undefined,
        bangla: bangla ?? undefined,
        english: english ?? undefined,
      },
      select: {
        id: true,
        surahId: true,
        paraId: true,
        number: true,
        arabic: true,
        transliteration: true,
        bangla: true,
        english: true,
      },
    });

    createdAyahs.push(newAyah);

    // Create Tafsir if provided
    if (tafsirData) {
      const {
        heading,
        summaryBn,
        summaryEn,
        detailBn,
        detailEn,
        scholar,
        reference,
        tags,
      } = tafsirData;

      const tafsirExists = await prisma.tafsir.findUnique({
        where: { ayahId: newAyah.id },
      });

      if (!tafsirExists) {
        const tafsirDataObj: any = { ayahId: newAyah.id };
        if (heading !== null && heading !== undefined) tafsirDataObj.heading = heading;
        if (summaryBn !== null && summaryBn !== undefined) tafsirDataObj.summaryBn = summaryBn;
        if (summaryEn !== null && summaryEn !== undefined) tafsirDataObj.summaryEn = summaryEn;
        if (detailBn !== null && detailBn !== undefined) tafsirDataObj.detailBn = detailBn;
        if (detailEn !== null && detailEn !== undefined) tafsirDataObj.detailEn = detailEn;
        if (scholar !== null && scholar !== undefined) tafsirDataObj.scholar = scholar;
        if (reference !== null && reference !== undefined) tafsirDataObj.reference = reference;
        if (tags !== null && tags !== undefined) tafsirDataObj.tags = tags;

        await prisma.tafsir.create({
          data: tafsirDataObj,
        });
        createdTafsirs.push({ ayahId: newAyah.id });
      } else {
        existingTafsirs.push(newAyah.id);
      }
    }
  }

  return {
    createdAyahs,
    existingAyahs,
    createdTafsirs,
    existingTafsirs,
  };
};

export const uploadServices = {
  uploadWordsFromFiles,
  uploadAyahsFromFiles,
  uploadAyahsAndTafsirFromFiles,
  uploadSurahAyahsFromFiles,
};
