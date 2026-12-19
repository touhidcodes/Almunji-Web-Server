import fs from "fs";
import { parse } from "csv-parse/sync";
import { Request, Response, NextFunction } from "express";
import httpStatus from "http-status";
import catchAsync from "@/utils/catchAsync";
import APIError from "@/errors/APIError";
import sendResponse from "@/utils/sendResponse";
import { IUploadFile } from "@/interfaces/file";
import { uploadServices } from "./upload.service";

// Upload dictionary words controller
const uploadDictionaryData = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    if (!req.file) {
      throw new APIError(httpStatus.BAD_REQUEST, "No file uploaded");
    }
    const file = req.file as IUploadFile;

    try {
      const fileContent = fs.readFileSync(file.path, "utf-8");
      const jsonData = JSON.parse(fileContent);

      const result = await uploadServices.uploadWordsFromFiles(jsonData);

      sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Dictionary JSON uploaded and processed successfully!",
        data: result,
      });
    } catch (error) {
      return next(error);
    } finally {
      fs.unlink(file.path, (err) => {
        if (err) console.error("Error deleting temp file:", err);
      });
    }
  }
);

// Upload ayahs controller
const uploadAyahData = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    if (!req.file) {
      throw new APIError(httpStatus.BAD_REQUEST, "No file uploaded");
    }

    const file = req.file as IUploadFile;

    try {
      const fileContent = fs.readFileSync(file.path, "utf-8");
      const jsonData = JSON.parse(fileContent);

      const result = await uploadServices.uploadAyahsFromFiles(jsonData);

      sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Ayah JSON uploaded and processed successfully!",
        data: result,
      });
    } catch (error) {
      return next(error);
    } finally {
      fs.unlink(file.path, (err) => {
        if (err) console.error("Error deleting temp file:", err);
      });
    }
  }
);

// Upload surah ayahs controller
const uploadSurahAyahData = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    if (!req.file) {
      throw new APIError(httpStatus.BAD_REQUEST, "No file uploaded");
    }

    const file = req.file as IUploadFile;

    try {
      const fileContent = fs.readFileSync(file.path, "utf-8");
      const jsonData = JSON.parse(fileContent);

      if (!Array.isArray(jsonData) || jsonData.length === 0) {
        throw new APIError(httpStatus.BAD_REQUEST, "Invalid JSON format: Expected non-empty array");
      }

      // Get surahId and paraId from the first entry
      const firstEntry = jsonData[0];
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
        jsonData
      );

      sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Surah ayahs JSON uploaded and processed successfully!",
        data: result,
      });
    } catch (error) {
      return next(error);
    } finally {
      fs.unlink(file.path, (err) => {
        if (err) console.error("Error deleting temp file:", err);
      });
    }
  }
);

// Upload ayahs with tafsir controller
const uploadAyahsWithTafsirData = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    if (!req.file) {
      throw new APIError(httpStatus.BAD_REQUEST, "No file uploaded");
    }

    const file = req.file as IUploadFile;

    try {
      const fileContent = fs.readFileSync(file.path, "utf-8");
      const jsonData = JSON.parse(fileContent);

      const result = await uploadServices.uploadAyahsAndTafsirFromFiles(jsonData);

      sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Ayah JSON with Tafsir uploaded and processed successfully!",
        data: result,
      });
    } catch (error) {
      return next(error);
    } finally {
      fs.unlink(file.path, (err) => {
        if (err) console.error("Error deleting temp file:", err);
      });
    }
  }
);

export const uploadController = {
  uploadDictionaryData,
  uploadAyahData,
  uploadAyahsWithTafsirData,
  uploadSurahAyahData,
};
