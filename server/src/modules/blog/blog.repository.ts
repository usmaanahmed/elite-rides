// Blog ke database queries (sirf queries, koi business logic nahi)
import { Blog } from "./blog.model.js";
import { BlogSaveData } from "./blog.types.js";

// Saare blogs, naye sab se upar. Content list me nahi chahiye, is liye chhor do
export function findAllBlogs() {
  return Blog.find().select("-content").sort({ createdAt: -1 }).lean();
}

// Sirf published blogs (website ke liye), naye sab se upar. Content list me nahi chahiye
export function findPublishedBlogs() {
  return Blog.find({ status: "published" }).select("-content").sort({ publishedAt: -1 }).lean();
}

// Slug se ek published blog (draft website par nahi dikhna chahiye)
export function findPublishedBlogBySlug(slug: string) {
  return Blog.findOne({ slug: slug, status: "published" }).lean();
}

// Blog ke views 1 se barhata hai (sirf published blog). timestamps band hain, warna har view par "Updated" date badal jati
export function increaseBlogViewCount(slug: string) {
  return Blog.updateOne({ slug: slug, status: "published" }, { $inc: { viewCount: 1 } }, { timestamps: false });
}

export function findBlogById(id: string) {
  return Blog.findById(id).lean();
}

export function findBlogBySlug(slug: string) {
  return Blog.findOne({ slug: slug }).lean();
}

export function createBlog(data: BlogSaveData) {
  return Blog.create(data);
}

export function updateBlogById(id: string, data: BlogSaveData) {
  return Blog.findByIdAndUpdate(id, data, { returnDocument: "after" }).lean();
}

export function deleteBlogById(id: string) {
  return Blog.findByIdAndDelete(id).lean();
}

// Kya yeh image kisi doosre blog me bhi lagi hai? (e.g. admin ne content copy-paste kiya ho)
export function findOtherBlogUsingImage(fileName: string, blogId: string) {
  // File name ka "." regex me "koi bhi character" hota hai, is liye usay "\." bana do
  const fileNamePattern = fileName.replaceAll(".", "\\.");

  return Blog.exists({
    _id: { $ne: blogId },
    $or: [{ coverImageFileName: fileName }, { content: { $regex: fileNamePattern } }],
  });
}
