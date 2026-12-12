import { redirect } from "next/navigation";

type OrgHomeProps = PageProps<"/org/[slug]">;

export default async function OrgHomePage({ params }: OrgHomeProps) {
  const { slug } = await params;
  redirect(`/org/${slug}/overview`);
}