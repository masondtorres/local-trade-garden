import { notFound } from "next/navigation";
import { BlogArticle, blogPostMetadata } from "@/components/Blog";
import { findBlogPost } from "@/content/blog";
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const post = findBlogPost("en", (await params).slug);
  if (!post) notFound();
  return blogPostMetadata("en", post);
}
export default async function Page({ params }: Props) {
  const post = findBlogPost("en", (await params).slug);
  if (!post) notFound();
  return <BlogArticle locale="en" post={post} />;
}
