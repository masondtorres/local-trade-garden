import { notFound } from "next/navigation";
import { BlogArticle, blogPostMetadata } from "@/components/Blog";
import { findBlogPost } from "@/content/blog";
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const post = findBlogPost("es", (await params).slug);
  if (!post) notFound();
  return blogPostMetadata("es", post);
}
export default async function Page({ params }: Props) {
  const post = findBlogPost("es", (await params).slug);
  if (!post) notFound();
  return <BlogArticle locale="es" post={post} />;
}
