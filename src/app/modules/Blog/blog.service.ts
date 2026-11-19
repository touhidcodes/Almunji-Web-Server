import httpStatus from "http-status";
import slugify from "slugify";
import { Prisma, Blog } from "@/generated/prisma/client";
import prisma from "@/utils/prisma";
import { paginationHelper } from "@/utils/paginationHelpers";
import APIError from "@/errors/APIError";
import { TBlogQueryFilter } from "./blog.interface";

// Service to create a new Blog
const createBlog = async (blogData: Omit<Blog, "slug">) => {
  const generatedSlug = slugify(blogData.title, { lower: true, strict: true });

  const existingBlog = await prisma.blog.findFirst({
    where: { slug: generatedSlug },
  });

  if (existingBlog) {
    throw new APIError(
      httpStatus.CONFLICT,
      "Blog with this title already exists"
    );
  }

  const result = await prisma.blog.create({
    data: {
      ...blogData,
      slug: generatedSlug,
    },
    select: {
      id: true,
      slug: true,
      thumbnail: true,
      title: true,
      summary: true,
      content: true,
    },
  });

  return result;
};

// Service to retrieve all Blog
const getAllBlogs = async () => {
  const result = await prisma.blog.findMany({
    where: { isDeleted: false, isPublished: true },
    select: {
      id: true,
      slug: true,
      thumbnail: true,
      title: true,
      summary: true,
      content: true,
      isPublished: true,
      isFeatured: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return result;
};

// Service to retrieve all Blog
const getAllBlogsByAdmin = async (options: TBlogQueryFilter) => {
  const { filters, pagination } = options;
  const { page, limit, skip, sortBy, sortOrder } =
    paginationHelper.calculatePagination(pagination);

  const andConditions: Prisma.BlogWhereInput[] = [];

  // Default to false unless explicitly set to "true" isDeleted filter
  const isDeletedQuery = filters?.isDeleted === "true";
  andConditions.push({ isDeleted: isDeletedQuery });

  // Search by featured blog
  const isFeaturedQuery =
    filters?.isFeatured === "true"
      ? true
      : filters?.isFeatured === "false"
        ? false
        : undefined;

  if (typeof isFeaturedQuery === "boolean") {
    andConditions.push({ isFeatured: isFeaturedQuery });
  }

  // Search by published blog
  const isPublishedQuery =
    filters?.isPublished === "true"
      ? true
      : filters?.isPublished === "false"
        ? false
        : undefined;

  if (typeof isPublishedQuery === "boolean") {
    andConditions.push({ isPublished: isPublishedQuery });
  }

  // Search by blog slug
  if (filters?.slug) {
    andConditions.push({
      slug: {
        equals: filters?.slug,
      },
    });
  }

  const whereConditions: Prisma.BlogWhereInput =
    andConditions.length > 0 ? { AND: andConditions } : {};

  const result = await prisma.blog.findMany({
    where: whereConditions,
    select: {
      id: true,
      slug: true,
      thumbnail: true,
      title: true,
      summary: true,
      content: true,
      isPublished: true,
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

  const total = await prisma.blog.count({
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

// Service to retrieve a specific Blog by ID
const getBlogById = async (id: string) => {
  const result = await prisma.blog.findUniqueOrThrow({
    where: { id },
    select: {
      id: true,
      slug: true,
      thumbnail: true,
      title: true,
      summary: true,
      content: true,
      isPublished: true,
      isFeatured: true,
    },
  });

  return result;
};

// Service to retrieve a specific Blog by slug
const getBlogBySlug = async (slug: string) => {
  const result = await prisma.blog.findUniqueOrThrow({
    where: { slug },
    select: {
      id: true,
      slug: true,
      thumbnail: true,
      title: true,
      summary: true,
      content: true,
      isPublished: true,
      isFeatured: true,
    },
  });

  return result;
};

// Service to update a Blog
const updateBlog = async (id: string, blogData: Partial<Blog>) => {
  // Prevent direct slug updates
  if ("slug" in blogData) {
    throw new APIError(
      httpStatus.BAD_REQUEST,
      "Updating slug directly is not allowed!"
    );
  }

  const existingBlog = await prisma.blog.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      slug: true,
    },
  });

  if (!existingBlog) {
    throw new APIError(httpStatus.NOT_FOUND, "Blog not found!");
  }

  const updateData: Prisma.BlogUpdateInput = { ...blogData };

  // Generate a new slug when the title changes
  if (blogData.title !== undefined) {
    const newTitle = blogData.title.trim();

    if (!newTitle) {
      throw new APIError(httpStatus.BAD_REQUEST, "Blog title cannot be empty!");
    }

    if (newTitle !== existingBlog.title) {
      const generatedSlug = slugify(newTitle, {
        lower: true,
        strict: true,
        trim: true,
      });

      // Check title uniqueness
      const existingTitle = await prisma.blog.findFirst({
        where: {
          title: newTitle,
          id: { not: id },
        },
        select: { id: true },
      });

      if (existingTitle) {
        throw new APIError(
          httpStatus.CONFLICT,
          "A blog with this title already exists!"
        );
      }

      // Check slug uniqueness
      const existingSlug = await prisma.blog.findFirst({
        where: {
          slug: generatedSlug,
          id: { not: id },
        },
        select: { id: true },
      });

      if (existingSlug) {
        throw new APIError(
          httpStatus.CONFLICT,
          "A blog with this generated slug already exists!"
        );
      }

      updateData.title = newTitle;
      updateData.slug = generatedSlug;
    }
  }

  const result = await prisma.blog.update({
    where: { id },
    data: updateData,
    select: {
      id: true,
      slug: true,
      thumbnail: true,
      title: true,
      summary: true,
      content: true,
      isPublished: true,
      isFeatured: true,
    },
  });

  return result;
};

// Service to delete a Blog (soft delete)
const deleteBlog = async (id: string) => {
  const result = await prisma.blog.update({
    where: { id },
    data: { isDeleted: true },
    select: {
      id: true,
      slug: true,
      title: true,
    },
  });
  return result;
};

// Service to delete a Blog (hard delete) only by Admin
const deleteBlogByAdmin = async (id: string) => {
  const existingBlog = await prisma.blog.findUnique({
    where: { id },
  });

  if (!existingBlog) {
    throw new APIError(httpStatus.NOT_FOUND, "Blog not found!");
  }

  const result = await prisma.blog.delete({
    where: { id },
    select: {
      id: true,
      slug: true,
      title: true,
    },
  });
  return result;
};

export const blogServices = {
  createBlog,
  getAllBlogs,
  getAllBlogsByAdmin,
  getBlogById,
  getBlogBySlug,
  updateBlog,
  deleteBlog,
  deleteBlogByAdmin,
};
