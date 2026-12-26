import { BlogIndex, blogIndexMetadata } from "@/components/Blog";
export const metadata = blogIndexMetadata("es");
export default function Page() { return <BlogIndex locale="es" />; }
