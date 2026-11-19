import { z } from "zod";

// Schema to create a book
const createBookSchema = z.object({
  body: z.object({
    name: z.string({ required_error: "Book name is required" }),
    description: z.string().optional(),
    cover: z.string({ required_error: "Cover is required" }),
    categoryId: z.string({ required_error: "Category ID is required" }),
  }),
});

// Schema to update a book
const updateBookSchema = z.object({
  body: z.object({
    name: z.string().trim().min(1, "Book name is required").optional(),
    description: z.string().optional(),
    cover: z.string().url("Invalid cover URL").optional(),
    categoryId: z.string().optional(),
    isFeatured: z.boolean().optional(),
  }),
});

export const bookValidationSchema = {
  createBookSchema,
  updateBookSchema,
};
