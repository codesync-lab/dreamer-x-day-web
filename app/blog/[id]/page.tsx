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
  // The post's own title and opening, not "Blog Post <docId>": this is what
  // search results and link previews show.
  const blog = await getBlogById(id);
  const title = blog?.title ? `${blog.title} - DreamerxDay` : "DreamerxDay Blog";
  const description = blog?.description
    ? String(blog.description).replace(/\s+/g, " ").trim().slice(0, 160)
    : "News and guides from DreamerxDay.";
  // openGraph/twitter here replace the layout's objects wholesale, so the
  // image has to be restated or previews lose it.
  const image = blog?.imageUrl || "/images/og-image.jpg";
  return {
    title,
    description,
    openGraph: { title, description, url: `/blog/${id}`, type: "article", siteName: "DreamerxDay", images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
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