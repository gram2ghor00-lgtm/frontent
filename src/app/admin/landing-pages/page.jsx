"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FiPlus, FiEdit2, FiCopy, FiTrash2, FiExternalLink, FiLink, FiEye, FiShoppingBag } from "react-icons/fi";
import { authFetch } from "@/services/api";

const toSlug = (v) =>
    v.toLowerCase().trim().replace(/[^a-z0-9-]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");

export default function LandingPagesAdmin() {
    const router = useRouter();
    const [pages, setPages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [title, setTitle] = useState("");
    const [slug, setSlug] = useState("");
    const [creating, setCreating] = useState(false);
    const [message, setMessage] = useState("");

    const load = async () => {
        setLoading(true);
        try {
            const res = await authFetch(`/api/admin/landing-page/get-all`);
            const json = await res.json();
            if (json.success) setPages(json.data);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
    }, []);

    const create = async (e) => {
        e.preventDefault();
        if (!title.trim()) return;
        setCreating(true);
        setMessage("");
        try {
            const res = await authFetch(`/api/admin/landing-page/create`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title, slug: slug || toSlug(title) }),
            });
            const json = await res.json();
            if (json.success) router.push(`/admin/landing-pages/${json.data._id}`);
            else setMessage(json.message);
        } finally {
            setCreating(false);
        }
    };

    const duplicate = async (id) => {
        const res = await authFetch(`/api/admin/landing-page/${id}/duplicate`, { method: "POST" });
        const json = await res.json();
        if (json.success) load();
        else alert(json.message);
    };

    const remove = async (p) => {
        if (!confirm(`"${p.title}" landing page delete করবেন? এটি আর ফেরত আনা যাবে না।`)) return;
        const res = await authFetch(`/api/admin/landing-page/${p._id}`, { method: "DELETE" });
        const json = await res.json();
        if (json.success) setPages((list) => list.filter((x) => x._id !== p._id));
        else alert(json.message);
    };

    const copyLink = async (p) => {
        await navigator.clipboard.writeText(`${window.location.origin}/lp/${p.slug}`);
        setMessage(`Link copied: /lp/${p.slug}`);
    };

    return (
        <div>
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-800">Landing Pages</h1>
                <p className="text-sm text-gray-500">যত খুশি অফার/প্রোডাক্ট landing page বানান — প্রতিটির নিজস্ব লিংক ও অর্ডার ফর্ম থাকবে।</p>
            </div>

            <form onSubmit={create} className="bg-gray-50 border border-gray-200 rounded-xl p-4 mb-6 grid gap-3 md:grid-cols-[1fr_1fr_auto] items-end">
                <label className="block">
                    <span className="block text-sm font-medium text-gray-700 mb-1">Page title *</span>
                    <input
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="e.g. Eid Offer — Gawa Ghee"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                        required
                    />
                </label>
                <label className="block">
                    <span className="block text-sm font-medium text-gray-700 mb-1">URL (optional)</span>
                    <div className="flex items-center border border-gray-300 rounded-lg bg-white overflow-hidden">
                        <span className="px-2 text-sm text-gray-400 border-r bg-gray-50 py-2">/lp/</span>
                        <input
                            value={slug}
                            onChange={(e) => setSlug(toSlug(e.target.value))}
                            placeholder={toSlug(title) || "eid-ghee-offer"}
                            className="flex-1 px-2 py-2 outline-none"
                        />
                    </div>
                </label>
                <button
                    type="submit"
                    disabled={creating}
                    className="inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-5 py-2 rounded-lg disabled:opacity-50"
                >
                    <FiPlus /> {creating ? "Creating..." : "New page"}
                </button>
            </form>

            {message && <p className="mb-4 text-sm text-indigo-700 bg-indigo-50 rounded-lg px-3 py-2">{message}</p>}

            {loading ? (
                <p className="text-gray-500">Loading...</p>
            ) : pages.length === 0 ? (
                <p className="text-gray-500 text-center py-10">এখনো কোনো landing page নেই। উপরে টাইটেল দিয়ে প্রথম পেজ বানান।</p>
            ) : (
                <div className="grid gap-3">
                    {pages.map((p) => (
                        <div key={p._id} className="border border-gray-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center gap-3">
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                    <Link href={`/admin/landing-pages/${p._id}`} className="font-semibold text-gray-800 hover:text-indigo-600 truncate">
                                        {p.title}
                                    </Link>
                                    <span className={`text-xs px-2 py-0.5 rounded-full ${p.isPublished ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-500"}`}>
                                        {p.isPublished ? "Published" : "Draft"}
                                    </span>
                                </div>
                                <p className="text-sm text-gray-500 truncate">/lp/{p.slug}</p>
                                <div className="flex gap-4 text-xs text-gray-500 mt-1">
                                    <span className="inline-flex items-center gap-1"><FiEye /> {p.views || 0} views</span>
                                    <span className="inline-flex items-center gap-1"><FiShoppingBag /> {p.orderCount || 0} orders</span>
                                    <span>Updated {new Date(p.updatedAt).toLocaleDateString()}</span>
                                </div>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                <Link href={`/admin/landing-pages/${p._id}`} className="inline-flex items-center gap-1 text-sm px-3 py-1.5 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700">
                                    <FiEdit2 /> Edit
                                </Link>
                                {p.isPublished && (
                                    <>
                                        <a href={`/lp/${p.slug}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm px-3 py-1.5 rounded-lg border hover:bg-gray-50">
                                            <FiExternalLink /> Open
                                        </a>
                                        <button onClick={() => copyLink(p)} className="inline-flex items-center gap-1 text-sm px-3 py-1.5 rounded-lg border hover:bg-gray-50">
                                            <FiLink /> Copy link
                                        </button>
                                    </>
                                )}
                                <button onClick={() => duplicate(p._id)} className="inline-flex items-center gap-1 text-sm px-3 py-1.5 rounded-lg border hover:bg-gray-50">
                                    <FiCopy /> Duplicate
                                </button>
                                <button onClick={() => remove(p)} className="inline-flex items-center gap-1 text-sm px-3 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50">
                                    <FiTrash2 /> Delete
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
