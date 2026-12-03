import React from "react";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProjectDetailClient from "@/components/ProjectDetailClient";
import { PROJECTS, DEVELOPER_INFO } from "@/data/portfolioData";

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

export const dynamicParams = false;

export async function generateStaticParams() {
  return [
    ...PROJECTS.map((p) => ({ slug: p.slug })),
    { slug: "aura-ecommerce" },
    { slug: "edusphere-erp" },
    { slug: "al-umaima-school-erp" },
    { slug: "pharmflow-system" },
    { slug: "medicare-hospital-erp" },
    { slug: "apex-business" },
  ];
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  let resolvedSlug = slug;
  if (slug === "aura-ecommerce") resolvedSlug = "al-umaima-ecommerce";
  if (slug === "edusphere-erp" || slug === "al-umaima-school-erp") resolvedSlug = "docusense-ai";
  if (slug === "pharmflow-system" || slug === "medicare-hospital-erp") resolvedSlug = "nexus-metrics";
  if (slug === "apex-business") resolvedSlug = "kalycor-corporate";
  const project = PROJECTS.find((p) => p.slug === resolvedSlug);

  if (!project) {
    return {
      title: `Project Not Found — ${DEVELOPER_INFO.name}`,
    };
  }

  return {
    title: `${project.title} — Case Study | ${DEVELOPER_INFO.technicalIdentity}`,
    description: project.shortDescription,
    alternates: {
      canonical: `/work/${project.slug}`,
    },
    openGraph: {
      title: `${project.title} — Case Study | ${DEVELOPER_INFO.technicalIdentity}`,
      description: project.shortDescription,
      url: `/work/${project.slug}`,
      images: [{ url: project.image }],
    },
  };
}

export default async function ProjectDetailPage({ params }: PageProps) {
  const { slug } = await params;
  if (slug === "aura-ecommerce") {
    redirect("/work/al-umaima-ecommerce");
  }
  if (slug === "edusphere-erp" || slug === "al-umaima-school-erp") {
    redirect("/work/docusense-ai");
  }
  if (slug === "pharmflow-system" || slug === "medicare-hospital-erp") {
    redirect("/work/nexus-metrics");
  }
  if (slug === "apex-business") {
    redirect("/work/kalycor-corporate");
  }

  const projectIndex = PROJECTS.findIndex((p) => p.slug === slug);
  if (projectIndex === -1) {
    notFound();
  }

  return (
    <>
      <Navbar />
      <ProjectDetailClient slug={slug} />
      <Footer />
    </>
  );
}
