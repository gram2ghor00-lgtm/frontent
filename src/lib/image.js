// Ask Cloudinary for a resized, auto-format/quality version of an image.
// Non-Cloudinary URLs and URLs that already carry a transformation are returned unchanged.
export function cldImage(url, width = 400) {
    if (typeof url !== "string" || !url.includes("res.cloudinary.com") || !url.includes("/upload/")) return url;
    const [base, rest] = url.split("/upload/");
    if (/^(?:[a-z]{1,3}_[^/]+,?)+\//.test(rest)) return url;
    return `${base}/upload/f_auto,q_auto,w_${width}/${rest}`;
}
