"use client";
import { useEffect } from "react";
import LandingRenderer from "@/components/landing/LandingRenderer";

export default function LandingClient({ page }) {
    useEffect(() => {
        const key = `lp_viewed_${page.slug}`;
        if (sessionStorage.getItem(key)) return;
        sessionStorage.setItem(key, "1");
        fetch(`/api/client/landing-page/${page.slug}/view`, { method: "POST" }).catch(() => {});
    }, [page.slug]);

    return <LandingRenderer page={page} />;
}
