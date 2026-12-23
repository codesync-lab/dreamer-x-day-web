import { Metadata } from "next";
import { getBlogById } from "@/app/firebase/getBlogById";
import { getAllBlogs } from "@/app/firebase/getAllBlogs";
import BlogDetailClient from "@/app/BlogDetailClient";

/* REQUIRED for static export */
export async function generateStaticParams() {
  const blogs = await getAllBlogs();

  return blogs.map((blog: { docId: string }) => ({
    id: String(blog.docId),
  }));
}

/* ✅ params IS A PROMISE */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;

  return {
    title: `Blog Post ${id}`,
    description: "Read this blog post",
  };
}

/* ✅ params IS A PROMISE */
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const blog = await getBlogById(id);

  if (!blog) {
    return <div>Blog not found</div>;
  }

  return <BlogDetailClient blog={blog} />;
}  