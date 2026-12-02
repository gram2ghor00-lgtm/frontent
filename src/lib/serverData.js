// Server-side data for pages. Responses are cached by Next.js and refreshed in the
// background, so visitors get HTML with data already inside instead of waiting for the API.
const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8080";
const REVALIDATE_SECONDS = 60;

async function getJson(path) {
    try {
        const res = await fetch(`${backendUrl}${path}`, {
            next: { revalidate: REVALIDATE_SECONDS },
            signal: AbortSignal.timeout(8000),
        });
        if (!res.ok) return null;
        const json = await res.json();
        return json.success ? json.data : null;
    } catch (error) {
        console.error(`Server fetch failed for ${path}:`, error.message);
        return null; // components fall back to fetching in the browser
    }
}

export async function getHomeData() {
    const [headers, products, topSelling, reviews] = await Promise.all([
        getJson("/api/client/header/headers"),
        getJson("/api/client/product/products?limit=50"),
        getJson("/api/client/product/top-selling?limit=20"),
        getJson("/api/client/review/reviews"),
    ]);
    return { headers, products, topSelling, reviews };
}
