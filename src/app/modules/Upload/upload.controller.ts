import { Request, Response, NextFunction } from "express";
import httpStatus from "http-status";
import catchAsync from "@/utils/catchAsync";
import APIError from "@/errors/APIError";
import sendResponse from "@/utils/sendResponse";
import { uploadServices } from "./upload.service";
import { uploadValidationSchema } from "./upload.validation";

// Upload dictionary words controller
const uploadDictionaryData = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    if (!req.file) {
      throw new APIError(httpStatus.BAD_REQUEST, "No file uploaded");
    }

    const file = req.file;

    try {
      const fileContent = file.buffer.toString("utf-8");
      const jsonData = JSON.parse(fileContent);

      // Validate using Zod
      const validatedData = uploadValidationSchema.dictionaryWordsUploadSchema.parse(jsonData);

      const result = await uploadServices.uploadWordsFromFiles(validatedData);

      sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Dictionary JSON uploaded and processed successfully!",
        data: result,
      });
    } catch (error) {
      if (error instanceof Error && "issues" in error) {
        return next(new APIError(httpStatus.BAD_REQUEST, "Invalid JSON structure"));
      }
      return next(error);
    }
  }
);

// Upload ayahs controller
const uploadAyahData = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    if (!req.file) {
      throw new APIError(httpStatus.BAD_REQUEST, "No file uploaded");
    }

    const file = req.file;

    try {
      const fileContent = file.buffer.toString("utf-8");
      const jsonData = JSON.parse(fileContent);

      // Validate using Zod
      const validatedData = uploadValidationSchema.ayahsUploadSchema.parse(jsonData);

      const result = await uploadServices.uploadAyahsFromFiles(validatedData);

      sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Ayah JSON uploaded and processed successfully!",
        data: result,
      });
    } catch (error) {
      if (error instanceof Error && "issues" in error) {
        return next(new APIError(httpStatus.BAD_REQUEST, "Invalid JSON structure"));
      }
      return next(error);
    }
  }
);

// Upload surah ayahs controller
const uploadSurahAyahData = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    if (!req.file) {
      throw new APIError(httpStatus.BAD_REQUEST, "No file uploaded");
    }

    const file = req.file;

    try {
      const fileContent = file.buffer.toString("utf-8");
      const jsonData = JSON.parse(fileContent);

      // Validate using Zod
      const validatedData = uploadValidationSchema.surahAyahsUploadSchema.parse(jsonData);

      if (!Array.isArray(validatedData) || validatedData.length === 0) {
        throw new APIError(httpStatus.BAD_REQUEST, "Invalid JSON format: Expected non-empty array");
      }

      // Get surahId and paraId from the first entry
      const firstEntry = validatedData[0];
      const surahId = String(firstEntry.surahId);
      const paraId = String(firstEntry.paraId);

      if (!surahId || !paraId) {
        throw new APIError(
          httpStatus.BAD_REQUEST,
          "surahId and paraId are required in the JSON data"
        );
      }

      const result = await uploadServices.uploadSurahAyahsFromFiles(
        surahId,
        paraId,
        validatedData
      );

      sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Surah ayahs JSON uploaded and processed successfully!",
        data: result,
      });
    } catch (error) {
      if (error instanceof Error && "issues" in error) {
        return next(new APIError(httpStatus.BAD_REQUEST, "Invalid JSON structure"));
      }
      return next(error);
    }
  }
);

// Upload ayahs with tafsir controller
const uploadAyahsWithTafsirData = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    if (!req.file) {
      throw new APIError(httpStatus.BAD_REQUEST, "No file uploaded");
    }

    const file = req.file;

    try {
      const fileContent = file.buffer.toString("utf-8");
      const jsonData = JSON.parse(fileContent);

      // Validate using Zod
      const validatedData = uploadValidationSchema.ayahsAndTafsirUploadSchema.parse(jsonData);

      const result = await uploadServices.uploadAyahsAndTafsirFromFiles(validatedData);

      sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Ayah JSON with Tafsir uploaded and processed successfully!",
        data: result,
      });
    } catch (error) {
      if (error instanceof Error && "issues" in error) {
        return next(new APIError(httpStatus.BAD_REQUEST, "Invalid JSON structure"));
      }
      return next(error);
    }
  }
);

export const uploadController = {
  uploadDictionaryData,
  uploadAyahData,
  uploadAyahsWithTafsirData,
  uploadSurahAyahData,
};
