import { notFound } from "next/navigation";
import AdminSectionPage from "@/features/administration/components/AdminSectionPage";
import { SECTIONS } from "@/features/administration/sections";

export function generateStaticParams() {
  return Object.keys(SECTIONS).map((section) => ({ section }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }) {
  const { section } = await params;
  return { title: `${SECTIONS[section]?.title ?? "Staff"} | Action For Disaster` };
}

export default async function AdminSection({ params }) {
  const { section } = await params;
  if (!Object.hasOwn(SECTIONS, section)) notFound();
  return <AdminSectionPage section={section} />;
}
