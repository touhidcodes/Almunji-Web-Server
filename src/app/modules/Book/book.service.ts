import httpStatus from "http-status";
import slugify from "slugify";
import { Book, Prisma } from "@/generated/prisma/client";
import APIError from "@/errors/APIError";
import { paginationHelper } from "@/utils/paginationHelpers";
import prisma from "@/utils/prisma";
import { bookQueryFields } from "./book.constants";
import { TBookQueryFilter } from "./book.interface";

// Service to create a Book
const createBook = async (bookData: Omit<Book, "slug">) => {
  const generatedSlug = slugify(bookData.name, { lower: true, strict: true });

  const existingBook = await prisma.book.findFirst({
    where: { slug: generatedSlug },
  });

  if (existingBook) {
    throw new APIError(httpStatus.CONFLICT, "Book name is already taken!");
  }

  // Check if the category exists
  const category = await prisma.bookCategories.findUnique({
    where: {
      id: bookData.categoryId,
    },
  });

  if (!category) {
    throw new APIError(httpStatus.NOT_FOUND, "Category not found!");
  }

  const result = await prisma.book.create({
    data: { ...bookData, slug: generatedSlug },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      cover: true,
      category: {
        select: {
          name: true,
        },
      },
      isFeatured: true,
    },
  });

  return result;
};

// Service to get all Books
const getAllBooks = async () => {
  const result = await prisma.book.findMany({
    where: { isDeleted: false },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      cover: true,
      category: {
        select: {
          name: true,
        },
      },
      isFeatured: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return result;
};

// Service to get all Books by admin
const getAllBooksByAdmin = async (options: TBookQueryFilter) => {
  const { filters, pagination, additional } = options;
  const { page, limit, skip, sortBy, sortOrder } =
    paginationHelper.calculatePagination(pagination);

  const andConditions: Prisma.BookWhereInput[] = [];

  // Default to false unless explicitly set to "true" isDeleted filter
  const isDeletedQuery = filters?.isDeleted === "true";
  andConditions.push({ isDeleted: isDeletedQuery });

  // Handle isFeatured only if explicitly passed as "true" or "false"
  const isFeaturedQuery =
    filters?.isFeatured === "true"
      ? true
      : filters?.isFeatured === "false"
        ? false
        : undefined;

  if (typeof isFeaturedQuery === "boolean") {
    andConditions.push({ isFeatured: isFeaturedQuery });
  }

  // Search by book name and description
  if (filters?.searchTerm) {
    andConditions.push({
      OR: bookQueryFields.map((field) => ({
        [field]: {
          contains: filters?.searchTerm,
        },
      })),
    });
  }

  // Search by book slug
  if (filters?.slug) {
    andConditions.push({
      slug: {
        equals: filters?.slug,
      },
    });
  }

  // Search by book category name
  if (filters?.category) {
    andConditions.push({
      category: {
        name: {
          contains: filters?.category,
        },
      },
    });
  }

  // Add additional filters
  if (Object.keys(additional).length > 0) {
    andConditions.push({
      AND: Object.keys(additional).map((key) => ({
        [key]: {
          contains: additional[key],
        },
      })),
    });
  }

  const whereConditions: Prisma.BookWhereInput =
    andConditions.length > 0 ? { AND: andConditions } : {};

  const result = await prisma.book.findMany({
    where: whereConditions,
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      cover: true,
      category: {
        select: {
          name: true,
        },
      },
      isFeatured: true,
    },
    skip,
    take: limit,
    orderBy:
      sortBy && sortOrder
        ? {
            [sortBy]: sortOrder,
          }
        : { createdAt: "desc" },
  });

  const total = await prisma.book.count({
    where: whereConditions,
  });

  return {
    meta: {
      page,
      limit,
      total,
    },
    data: result,
  };
};

// Service to get a specific Book by ID
const getBookById = async (id: string) => {
  const result = await prisma.book.findUniqueOrThrow({
    where: { id },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      cover: true,
      category: {
        select: {
          name: true,
        },
      },
      isFeatured: true,
    },
  });

  return result;
};

// Service to get a specific Book by slug
const getBookBySlug = async (slug: string) => {
  const result = await prisma.book.findUniqueOrThrow({
    where: { slug },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      cover: true,
      category: {
        select: {
          name: true,
        },
      },
      isFeatured: true,
    },
  });

  return result;
};

// Service to get all Books by Category ID
const getBooksByCategoryId = async (categoryId: string) => {
  const books = await prisma.book.findMany({
    where: {
      categoryId,
    },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      cover: true,
      isFeatured: true,
      category: {
        select: {
          name: true,
        },
      },
    },
    orderBy: {
      name: "asc",
    },
  });

  return books;
};

// Service to update a book
const updateBook = async (id: string, bookData: Partial<Book>) => {
  const existingBook = await prisma.book.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      slug: true,
    },
  });

  if (!existingBook) {
    throw new APIError(httpStatus.NOT_FOUND, "Book not found!");
  }

  const updateData: Prisma.BookUpdateInput = { ...bookData };

  // Regenerate slug only when the name changes
  if (bookData.name !== undefined) {
    const newName = bookData.name.trim();

    if (newName !== existingBook.name) {
      const generatedSlug = slugify(newName, {
        lower: true,
        strict: true,
        trim: true,
      });

      // Check whether the new name already exists
      const existingName = await prisma.book.findFirst({
        where: {
          name: newName,
          id: { not: id },
        },
        select: { id: true },
      });

      if (existingName) {
        throw new APIError(
          httpStatus.CONFLICT,
          "A book with this name already exists!"
        );
      }

      // Check whether the generated slug already exists
      const existingSlug = await prisma.book.findFirst({
        where: {
          slug: generatedSlug,
          id: { not: id },
        },
        select: { id: true },
      });

      if (existingSlug) {
        throw new APIError(
          httpStatus.CONFLICT,
          "A book with this generated slug already exists!"
        );
      }

      updateData.name = newName;
      updateData.slug = generatedSlug;
    }
  }

  const result = await prisma.book.update({
    where: { id },
    data: updateData,
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      cover: true,
      category: {
        select: {
          name: true,
        },
      },
      isFeatured: true,
    },
  });

  return result;
};

// Service to delete a Book (Soft Delete)
const deleteBook = async (id: string) => {
  const result = await prisma.book.update({
    where: { id },
    data: {
      isDeleted: true,
    },
    select: {
      id: true,
      name: true,
      slug: true,
    },
  });

  return result;
};

// Service to delete a Book (Hard Delete) by Admin
const deleteBookByAdmin = async (id: string) => {
  const existingBook = await prisma.book.findUnique({
    where: { id },
  });

  if (!existingBook) {
    throw new APIError(httpStatus.NOT_FOUND, "Book not found!");
  }

  const result = await prisma.$transaction([
    prisma.bookContent.deleteMany({
      where: { bookId: id },
    }),

    prisma.book.delete({
      where: { id },
      select: {
        id: true,
        name: true,
        slug: true,
      },
    }),
  ]);

  return result[1];
};

export const bookServices = {
  createBook,
  getAllBooks,
  getAllBooksByAdmin,
  getBookById,
  getBookBySlug,
  getBooksByCategoryId,
  updateBook,
  deleteBook,
  deleteBookByAdmin,
};
