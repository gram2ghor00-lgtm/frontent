import { notFound } from "next/navigation";
import LandingClient from "./LandingClient";

const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8080";

async function getPage(slug) {
    try {
        const res = await fetch(`${backendUrl}/api/client/landing-page/${encodeURIComponent(slug)}`, { cache: "no-store" });
        const json = await res.json();
        return json.success ? json.data : null;
    } catch (error) {
        console.error("Landing page fetch failed:", error);
        return null;
    }
}

export async function generateMetadata({ params }) {
    const { slug } = await params;
    const page = await getPage(slug);
    if (!page) return { title: "Page not found | Gram2Ghor" };

    const hero = (page.sections || []).find((s) => s.type === "hero");
    const title = page.metaTitle || page.title;
    const description = page.metaDescription || hero?.data?.subheading || "Gram2Ghor";
    const image = page.ogImage || hero?.data?.image || "/logo.png";

    return {
        title: `${title} | Gram2Ghor`,
        description,
        openGraph: { title, description, images: [{ url: image }], type: "website", siteName: "Gram2Ghor" },
        twitter: { card: "summary_large_image", title, description, images: [image] },
    };
}

export default async function LandingPage({ params }) {
    const { slug } = await params;
    const page = await getPage(slug);
    if (!page) notFound();
    return <LandingClient page={page} />;
}
