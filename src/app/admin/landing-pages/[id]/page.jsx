"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
    FiArrowLeft, FiArrowUp, FiArrowDown, FiTrash2, FiCopy, FiPlus, FiSave, FiExternalLink,
    FiChevronDown, FiChevronRight, FiUpload, FiX, FiSearch, FiMonitor, FiSmartphone,
} from "react-icons/fi";
import { authFetch } from "@/services/api";
import LandingRenderer from "@/components/landing/LandingRenderer";

/* ---------- Section catalogue: what admins can add and which fields each has ---------- */

const SECTION_DEFS = {
    hero: {
        label: "Hero / Top banner",
        fields: [["heading", "text", "Heading"], ["subheading", "textarea", "Sub-heading"], ["image", "image", "Banner image"], ["buttonText", "text", "Button text (scrolls to order form)"], ["bgColor", "color", "Background color"]],
        defaults: { heading: "আপনার অফারের শিরোনাম", subheading: "", image: "", buttonText: "এখনই অর্ডার করুন" },
    },
    text: {
        label: "Text block",
        fields: [["heading", "text", "Heading"], ["body", "textarea", "Text"], ["align", "align", "Alignment"], ["bgColor", "color", "Background color"]],
        defaults: { heading: "", body: "", align: "center" },
    },
    image: {
        label: "Single image",
        fields: [["url", "image", "Image"], ["caption", "text", "Caption"], ["bgColor", "color", "Background color"]],
        defaults: { url: "", caption: "" },
    },
    gallery: {
        label: "Image gallery",
        fields: [["heading", "text", "Heading"], ["images", "imageList", "Images"], ["bgColor", "color", "Background color"]],
        defaults: { heading: "", images: [] },
    },
    video: {
        label: "YouTube video",
        fields: [["heading", "text", "Heading"], ["url", "text", "YouTube link"], ["bgColor", "color", "Background color"]],
        defaults: { heading: "", url: "" },
    },
    features: {
        label: "Benefits / Features list",
        fields: [["heading", "text", "Heading"], ["image", "image", "Image (optional)"], ["items", "stringList", "Points"], ["bgColor", "color", "Background color"]],
        defaults: { heading: "কেন আমাদের পণ্য নিবেন?", items: [""] },
    },
    testimonials: {
        label: "Customer reviews",
        fields: [["heading", "text", "Heading"], ["items", "objectList", "Reviews", [["name", "text", "Name"], ["text", "textarea", "Review"], ["image", "image", "Screenshot / photo"]]], ["bgColor", "color", "Background color"]],
        defaults: { heading: "গ্রাহকদের মতামত", items: [{ name: "", text: "", image: "" }] },
    },
    faq: {
        label: "FAQ",
        fields: [["heading", "text", "Heading"], ["items", "objectList", "Questions", [["q", "text", "Question"], ["a", "textarea", "Answer"]]], ["bgColor", "color", "Background color"]],
        defaults: { heading: "সাধারণ জিজ্ঞাসা", items: [{ q: "", a: "" }] },
    },
    cta: {
        label: "Call-to-action",
        fields: [["heading", "text", "Heading"], ["subheading", "textarea", "Sub-text"], ["buttonText", "text", "Button text"], ["bgColor", "color", "Background color"]],
        defaults: { heading: "সীমিত সময়ের অফার!", subheading: "", buttonText: "এখনই অর্ডার করুন" },
    },
    countdown: {
        label: "Offer countdown timer",
        fields: [["heading", "text", "Heading"], ["endDate", "datetime", "Offer ends at"], ["expiredText", "text", "Text after it ends"], ["bgColor", "color", "Background color"]],
        defaults: { heading: "অফার শেষ হতে বাকি", endDate: "", expiredText: "অফারটি শেষ হয়ে গেছে" },
    },
    orderForm: {
        label: "Order form",
        fields: [["heading", "text", "Heading"], ["buttonText", "text", "Submit button text"], ["successMessage", "text", "Message after order"], ["bgColor", "color", "Background color"]],
        defaults: { heading: "অর্ডার করতে নিচের ফর্মটি পূরণ করুন", buttonText: "অর্ডার কনফার্ম করুন", successMessage: "" },
    },
};

let keySeq = 0;
const withKey = (s) => ({ ...s, _key: s._id || `new-${++keySeq}` });

/* ---------- Small form controls ---------- */

const inputCls = "w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200";

async function uploadImage(file) {
    const fd = new FormData();
    fd.append("image", file);
    const res = await authFetch(`/api/admin/landing-page/upload-image`, { method: "POST", body: fd });
    const json = await res.json();
    if (!json.success) throw new Error(json.message || "Upload failed");
    return json.data.url;
}

function ImageInput({ value, onChange }) {
    const [busy, setBusy] = useState(false);
    const ref = useRef(null);
    const pick = async (e) => {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (!file) return;
        setBusy(true);
        try {
            onChange(await uploadImage(file));
        } catch (err) {
            alert(err.message);
        } finally {
            setBusy(false);
        }
    };
    return (
        <div className="flex gap-2 items-start">
            {value ? (
                <div className="relative w-16 h-16 flex-shrink-0">
                    <img src={value} alt="" className="w-16 h-16 object-cover rounded-lg border" />
                    <button type="button" onClick={() => onChange("")} className="absolute -top-2 -right-2 bg-white border rounded-full p-0.5 text-red-600" aria-label="Remove image">
                        <FiX className="w-3 h-3" />
                    </button>
                </div>
            ) : null}
            <div className="flex-1 grid gap-1.5">
                <button type="button" onClick={() => ref.current?.click()} disabled={busy} className="inline-flex items-center justify-center gap-2 text-sm px-3 py-2 border border-dashed border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50">
                    <FiUpload /> {busy ? "Uploading..." : value ? "Replace image" : "Upload image"}
                </button>
                <input value={value || ""} onChange={(e) => onChange(e.target.value)} placeholder="or paste image URL" className={inputCls} />
            </div>
            <input ref={ref} type="file" accept="image/*" className="hidden" onChange={pick} />
        </div>
    );
}

function ColorInput({ value, onChange, allowEmpty = true }) {
    return (
        <div className="flex items-center gap-2">
            <input type="color" value={value || "#ffffff"} onChange={(e) => onChange(e.target.value)} className="w-10 h-9 border rounded cursor-pointer" />
            <input value={value || ""} onChange={(e) => onChange(e.target.value)} placeholder={allowEmpty ? "default" : ""} className={`${inputCls} max-w-32`} />
            {allowEmpty && value && (
                <button type="button" onClick={() => onChange("")} className="text-xs text-gray-500 hover:text-red-600">reset</button>
            )}
        </div>
    );
}

function ListControls({ onUp, onDown, onRemove }) {
    return (
        <div className="flex gap-1 flex-shrink-0">
            <button type="button" onClick={onUp} className="p-1.5 rounded hover:bg-gray-100" aria-label="Move up"><FiArrowUp className="w-3.5 h-3.5" /></button>
            <button type="button" onClick={onDown} className="p-1.5 rounded hover:bg-gray-100" aria-label="Move down"><FiArrowDown className="w-3.5 h-3.5" /></button>
            <button type="button" onClick={onRemove} className="p-1.5 rounded hover:bg-red-50 text-red-600" aria-label="Remove"><FiTrash2 className="w-3.5 h-3.5" /></button>
        </div>
    );
}

const moveItem = (arr, i, dir) => {
    const j = i + dir;
    if (j < 0 || j >= arr.length) return arr;
    const next = [...arr];
    [next[i], next[j]] = [next[j], next[i]];
    return next;
};

function Field({ type, value, onChange, sub }) {
    switch (type) {
        case "text":
            return <input value={value || ""} onChange={(e) => onChange(e.target.value)} className={inputCls} />;
        case "textarea":
            return <textarea rows={3} value={value || ""} onChange={(e) => onChange(e.target.value)} className={inputCls} />;
        case "image":
            return <ImageInput value={value} onChange={onChange} />;
        case "color":
            return <ColorInput value={value} onChange={onChange} />;
        case "datetime":
            return <input type="datetime-local" value={value || ""} onChange={(e) => onChange(e.target.value)} className={inputCls} />;
        case "align":
            return (
                <select value={value || "center"} onChange={(e) => onChange(e.target.value)} className={inputCls}>
                    <option value="center">Center</option>
                    <option value="left">Left</option>
                </select>
            );
        case "stringList": {
            const list = value || [];
            return (
                <div className="grid gap-2">
                    {list.map((item, i) => (
                        <div key={i} className="flex gap-1 items-center">
                            <input value={item} onChange={(e) => onChange(list.map((x, j) => (j === i ? e.target.value : x)))} className={inputCls} />
                            <ListControls onUp={() => onChange(moveItem(list, i, -1))} onDown={() => onChange(moveItem(list, i, 1))} onRemove={() => onChange(list.filter((_, j) => j !== i))} />
                        </div>
                    ))}
                    <button type="button" onClick={() => onChange([...list, ""])} className="text-sm text-indigo-600 hover:underline justify-self-start">+ Add point</button>
                </div>
            );
        }
        case "imageList": {
            const list = value || [];
            return (
                <div className="grid gap-2">
                    {list.map((item, i) => (
                        <div key={i} className="flex gap-1 items-start">
                            <div className="flex-1"><ImageInput value={item} onChange={(v) => onChange(list.map((x, j) => (j === i ? v : x)))} /></div>
                            <ListControls onUp={() => onChange(moveItem(list, i, -1))} onDown={() => onChange(moveItem(list, i, 1))} onRemove={() => onChange(list.filter((_, j) => j !== i))} />
                        </div>
                    ))}
                    <button type="button" onClick={() => onChange([...list, ""])} className="text-sm text-indigo-600 hover:underline justify-self-start">+ Add image</button>
                </div>
            );
        }
        case "objectList": {
            const list = value || [];
            const blank = Object.fromEntries(sub.map(([k]) => [k, ""]));
            return (
                <div className="grid gap-3">
                    {list.map((item, i) => (
                        <div key={i} className="border border-gray-200 rounded-lg p-3 grid gap-2 bg-gray-50/60">
                            <div className="flex justify-between items-center">
                                <span className="text-xs font-semibold text-gray-500">#{i + 1}</span>
                                <ListControls onUp={() => onChange(moveItem(list, i, -1))} onDown={() => onChange(moveItem(list, i, 1))} onRemove={() => onChange(list.filter((_, j) => j !== i))} />
                            </div>
                            {sub.map(([k, t, label]) => (
                                <label key={k} className="block">
                                    <span className="block text-xs text-gray-600 mb-1">{label}</span>
                                    <Field type={t} value={item?.[k]} onChange={(v) => onChange(list.map((x, j) => (j === i ? { ...x, [k]: v } : x)))} />
                                </label>
                            ))}
                        </div>
                    ))}
                    <button type="button" onClick={() => onChange([...list, blank])} className="text-sm text-indigo-600 hover:underline justify-self-start">+ Add item</button>
                </div>
            );
        }
        default:
            return null;
    }
}

/* ---------- Section card ---------- */

function SectionCard({ section, index, total, open, onToggle, onChange, onMove, onDuplicate, onRemove }) {
    const def = SECTION_DEFS[section.type];
    const summary = section.data?.heading || section.data?.caption || "";
    return (
        <div className="border border-gray-200 rounded-xl bg-white">
            <div className="flex items-center gap-2 px-3 py-2.5">
                <button type="button" onClick={onToggle} className="flex-1 flex items-center gap-2 text-left min-w-0">
                    {open ? <FiChevronDown className="flex-shrink-0" /> : <FiChevronRight className="flex-shrink-0" />}
                    <span className="font-semibold text-sm text-gray-800 flex-shrink-0">{def?.label || section.type}</span>
                    {summary && <span className="text-xs text-gray-400 truncate">— {summary}</span>}
                </button>
                <div className="flex gap-0.5 flex-shrink-0">
                    <button type="button" disabled={index === 0} onClick={() => onMove(-1)} className="p-1.5 rounded hover:bg-gray-100 disabled:opacity-30" aria-label="Move section up"><FiArrowUp className="w-4 h-4" /></button>
                    <button type="button" disabled={index === total - 1} onClick={() => onMove(1)} className="p-1.5 rounded hover:bg-gray-100 disabled:opacity-30" aria-label="Move section down"><FiArrowDown className="w-4 h-4" /></button>
                    <button type="button" onClick={onDuplicate} className="p-1.5 rounded hover:bg-gray-100" aria-label="Duplicate section"><FiCopy className="w-4 h-4" /></button>
                    <button type="button" onClick={onRemove} className="p-1.5 rounded hover:bg-red-50 text-red-600" aria-label="Delete section"><FiTrash2 className="w-4 h-4" /></button>
                </div>
            </div>
            {open && def && (
                <div className="border-t border-gray-100 p-3 grid gap-3">
                    {def.fields.map(([key, type, label, sub]) => (
                        <label key={key} className="block">
                            <span className="block text-xs font-medium text-gray-600 mb-1">{label}</span>
                            <Field type={type} sub={sub} value={section.data?.[key]} onChange={(v) => onChange({ ...section.data, [key]: v })} />
                        </label>
                    ))}
                </div>
            )}
        </div>
    );
}

/* ---------- Product picker ---------- */

function ProductPicker({ value, onChange }) {
    const [search, setSearch] = useState("");
    const [results, setResults] = useState([]);

    useEffect(() => {
        const t = setTimeout(async () => {
            const res = await authFetch(`/api/admin/product/get-all-product`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ page: 1, limit: 20, search }),
            });
            const json = await res.json();
            if (json.success) setResults(json.data);
        }, 300);
        return () => clearTimeout(t);
    }, [search]);

    const ids = new Set(value.map((p) => p._id));
    const name = (p) => `${p.firstName} ${p.lastName || ""}`.trim();

    return (
        <div className="grid gap-3">
            {value.length > 0 && (
                <div className="grid gap-2">
                    {value.map((p) => (
                        <div key={p._id} className="flex items-center gap-2 border border-indigo-200 bg-indigo-50 rounded-lg p-2">
                            {p.cover_image && <img src={p.cover_image} alt="" className="w-9 h-9 rounded object-cover" />}
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium truncate">{name(p)}</p>
                                <p className="text-xs text-gray-500 truncate">{(p.weights || []).map((w) => `${w.weight} ৳${w.price}`).join(" · ")}</p>
                            </div>
                            <button type="button" onClick={() => onChange(value.filter((x) => x._id !== p._id))} className="p-1 text-red-600" aria-label="Remove product"><FiX /></button>
                        </div>
                    ))}
                </div>
            )}
            <div className="flex items-center gap-2 border border-gray-300 rounded-lg px-3">
                <FiSearch className="text-gray-400" />
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products to add" className="flex-1 py-2 text-sm outline-none" />
            </div>
            <div className="max-h-56 overflow-y-auto grid gap-1">
                {results.filter((p) => !ids.has(p._id)).map((p) => (
                    <button key={p._id} type="button" onClick={() => onChange([...value, p])} className="flex items-center gap-2 text-left p-2 rounded-lg hover:bg-gray-50">
                        {p.cover_image ? <img src={p.cover_image} alt="" className="w-8 h-8 rounded object-cover" /> : <span className="w-8 h-8 rounded bg-gray-100" />}
                        <span className="flex-1 text-sm truncate">{name(p)}</span>
                        <FiPlus className="text-indigo-600" />
                    </button>
                ))}
            </div>
        </div>
    );
}

/* ---------- Page ---------- */

export default function LandingPageBuilder() {
    const { id } = useParams();
    const [page, setPage] = useState(null);
    const [error, setError] = useState("");
    const [tab, setTab] = useState("sections");
    const [openKey, setOpenKey] = useState(null);
    const [dirty, setDirty] = useState(false);
    const [saving, setSaving] = useState(false);
    const [notice, setNotice] = useState("");
    const [showAdd, setShowAdd] = useState(false);
    const [previewMode, setPreviewMode] = useState("mobile");
    const [mobileView, setMobileView] = useState("edit");

    useEffect(() => {
        (async () => {
            const res = await authFetch(`/api/admin/landing-page/${id}`);
            const json = await res.json();
            if (json.success) setPage({ ...json.data, sections: json.data.sections.map(withKey) });
            else setError(json.message || "Not found");
        })();
    }, [id]);

    useEffect(() => {
        const warn = (e) => {
            if (!dirty) return;
            e.preventDefault();
            e.returnValue = "";
        };
        window.addEventListener("beforeunload", warn);
        return () => window.removeEventListener("beforeunload", warn);
    }, [dirty]);

    const update = useCallback((patch) => {
        setPage((p) => ({ ...p, ...patch }));
        setDirty(true);
        setNotice("");
    }, []);

    const setSections = (fn) => update({ sections: fn(page.sections) });

    const addSection = (type) => {
        const s = withKey({ type, data: JSON.parse(JSON.stringify(SECTION_DEFS[type].defaults)) });
        // Insert new sections before the order form so the form stays near the end
        const formIdx = page.sections.findIndex((x) => x.type === "orderForm");
        const at = type !== "orderForm" && formIdx >= 0 ? formIdx : page.sections.length;
        setSections((list) => [...list.slice(0, at), s, ...list.slice(at)]);
        setOpenKey(s._key);
        setShowAdd(false);
    };

    const save = async (publish) => {
        setSaving(true);
        setNotice("");
        try {
            const body = {
                title: page.title,
                slug: page.slug,
                isPublished: publish ?? page.isPublished,
                metaTitle: page.metaTitle,
                metaDescription: page.metaDescription,
                ogImage: page.ogImage,
                theme: page.theme,
                freeDelivery: page.freeDelivery,
                products: page.products.map((p) => p._id),
                sections: page.sections.map(({ type, data }) => ({ type, data })),
            };
            const res = await authFetch(`/api/admin/landing-page/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
            });
            const json = await res.json();
            if (!json.success) {
                setNotice(`❌ ${json.message}`);
                return;
            }
            setPage({ ...json.data, sections: json.data.sections.map(withKey) });
            setOpenKey(null);
            setDirty(false);
            setNotice(json.data.isPublished ? "✅ Saved & live" : "✅ Saved as draft");
        } catch (err) {
            setNotice(`❌ ${err.message}`);
        } finally {
            setSaving(false);
        }
    };

    if (error) return <p className="text-red-600">{error}</p>;
    if (!page) return <p className="text-gray-500">Loading...</p>;

    const theme = page.theme || {};

    return (
        <div>
            {/* Top bar */}
            <div className="flex flex-wrap items-center gap-3 mb-4">
                <Link href="/admin/landing-pages" className="p-2 rounded-lg hover:bg-gray-100" aria-label="Back"><FiArrowLeft /></Link>
                <div className="flex-1 min-w-0">
                    <h1 className="text-xl font-bold text-gray-800 truncate">{page.title}</h1>
                    <p className="text-xs text-gray-500">
                        /lp/{page.slug} · {page.isPublished ? <span className="text-emerald-600">Published</span> : "Draft"}
                        {dirty && <span className="text-amber-600"> · unsaved changes</span>}
                    </p>
                </div>
                {page.isPublished && (
                    <a href={`/lp/${page.slug}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm px-3 py-2 rounded-lg border hover:bg-gray-50">
                        <FiExternalLink /> Open
                    </a>
                )}
                <button onClick={() => save()} disabled={saving} className="inline-flex items-center gap-1 text-sm px-4 py-2 rounded-lg border border-indigo-200 text-indigo-700 hover:bg-indigo-50 disabled:opacity-50">
                    <FiSave /> {saving ? "Saving..." : "Save"}
                </button>
                <button
                    onClick={() => save(!page.isPublished)}
                    disabled={saving}
                    className={`text-sm px-4 py-2 rounded-lg text-white disabled:opacity-50 ${page.isPublished ? "bg-gray-600 hover:bg-gray-700" : "bg-emerald-600 hover:bg-emerald-700"}`}
                >
                    {page.isPublished ? "Unpublish" : "Save & Publish"}
                </button>
            </div>
            {notice && <p className="mb-3 text-sm bg-gray-50 rounded-lg px-3 py-2">{notice}</p>}

            {/* Mobile: switch between editor and preview */}
            <div className="xl:hidden flex rounded-lg bg-gray-100 p-1 mb-3">
                {["edit", "preview"].map((v) => (
                    <button key={v} onClick={() => setMobileView(v)} className={`flex-1 text-sm py-1.5 rounded-md ${mobileView === v ? "bg-white shadow font-semibold" : "text-gray-500"}`}>
                        {v === "edit" ? "Editor" : "Preview"}
                    </button>
                ))}
            </div>

            <div className="grid xl:grid-cols-[minmax(0,420px)_minmax(0,1fr)] gap-5">
                {/* Editor */}
                <div className={`${mobileView === "edit" ? "" : "hidden"} xl:block`}>
                    <div className="flex border-b mb-3">
                        {[["sections", "Sections"], ["settings", "Settings & Products"]].map(([k, label]) => (
                            <button key={k} onClick={() => setTab(k)} className={`px-4 py-2 text-sm -mb-px border-b-2 ${tab === k ? "border-indigo-600 text-indigo-700 font-semibold" : "border-transparent text-gray-500"}`}>
                                {label}
                            </button>
                        ))}
                    </div>

                    {tab === "sections" ? (
                        <div className="grid gap-2">
                            {page.sections.length === 0 && <p className="text-sm text-gray-500 text-center py-6">কোনো সেকশন নেই — নিচে থেকে যোগ করুন।</p>}
                            {page.sections.map((s, i) => (
                                <SectionCard
                                    key={s._key}
                                    section={s}
                                    index={i}
                                    total={page.sections.length}
                                    open={openKey === s._key}
                                    onToggle={() => setOpenKey(openKey === s._key ? null : s._key)}
                                    onChange={(data) => setSections((list) => list.map((x) => (x._key === s._key ? { ...x, data } : x)))}
                                    onMove={(dir) => setSections((list) => moveItem(list, i, dir))}
                                    onDuplicate={() => setSections((list) => [...list.slice(0, i + 1), withKey({ type: s.type, data: JSON.parse(JSON.stringify(s.data || {})) }), ...list.slice(i + 1)])}
                                    onRemove={() => confirm("এই সেকশনটি মুছে ফেলবেন?") && setSections((list) => list.filter((x) => x._key !== s._key))}
                                />
                            ))}

                            <div className="relative">
                                <button onClick={() => setShowAdd(!showAdd)} className="w-full inline-flex items-center justify-center gap-2 py-3 border-2 border-dashed border-indigo-200 text-indigo-600 rounded-xl hover:bg-indigo-50 font-semibold text-sm">
                                    <FiPlus /> Add section
                                </button>
                                {showAdd && (
                                    <div className="grid grid-cols-2 gap-2 mt-2 p-2 border rounded-xl bg-white shadow-sm">
                                        {Object.entries(SECTION_DEFS).map(([type, def]) => (
                                            <button key={type} onClick={() => addSection(type)} className="text-left text-sm px-3 py-2 rounded-lg hover:bg-indigo-50">
                                                {def.label}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="grid gap-5">
                            <div className="grid gap-3">
                                <label className="block">
                                    <span className="block text-xs font-medium text-gray-600 mb-1">Page title (admin)</span>
                                    <input value={page.title} onChange={(e) => update({ title: e.target.value })} className={inputCls} />
                                </label>
                                <label className="block">
                                    <span className="block text-xs font-medium text-gray-600 mb-1">URL</span>
                                    <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
                                        <span className="px-2 text-sm text-gray-400 bg-gray-50 border-r py-2">/lp/</span>
                                        <input
                                            value={page.slug}
                                            onChange={(e) => update({ slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, "-") })}
                                            className="flex-1 px-2 py-2 text-sm outline-none"
                                        />
                                    </div>
                                    {page.isPublished && <span className="text-xs text-amber-600">URL বদলালে আগের শেয়ার করা লিংক কাজ করবে না।</span>}
                                </label>
                            </div>

                            <div>
                                <h3 className="font-semibold text-sm text-gray-800 mb-1">Order form products</h3>
                                <p className="text-xs text-gray-500 mb-2">কাস্টমার অর্ডার ফর্ম থেকে এই প্রোডাক্টগুলোর যেকোনো সাইজ/ওজন বেছে নিতে পারবে। দাম ও স্টক প্রোডাক্ট থেকেই আসবে।</p>
                                <ProductPicker value={page.products || []} onChange={(products) => update({ products })} />
                                <label className="flex items-center gap-2 mt-3 text-sm">
                                    <input type="checkbox" checked={!!page.freeDelivery} onChange={(e) => update({ freeDelivery: e.target.checked })} />
                                    Free delivery on this page
                                </label>
                            </div>

                            <div className="grid gap-3">
                                <h3 className="font-semibold text-sm text-gray-800">Colors</h3>
                                {[["primaryColor", "Button / accent color"], ["backgroundColor", "Page background"], ["textColor", "Text color"]].map(([k, label]) => (
                                    <label key={k} className="block">
                                        <span className="block text-xs font-medium text-gray-600 mb-1">{label}</span>
                                        <ColorInput allowEmpty={false} value={theme[k]} onChange={(v) => update({ theme: { ...theme, [k]: v } })} />
                                    </label>
                                ))}
                            </div>

                            <div className="grid gap-3">
                                <h3 className="font-semibold text-sm text-gray-800">SEO & Facebook share preview</h3>
                                <label className="block">
                                    <span className="block text-xs font-medium text-gray-600 mb-1">Meta title</span>
                                    <input value={page.metaTitle || ""} onChange={(e) => update({ metaTitle: e.target.value })} placeholder={page.title} className={inputCls} />
                                </label>
                                <label className="block">
                                    <span className="block text-xs font-medium text-gray-600 mb-1">Meta description</span>
                                    <textarea rows={2} value={page.metaDescription || ""} onChange={(e) => update({ metaDescription: e.target.value })} className={inputCls} />
                                </label>
                                <label className="block">
                                    <span className="block text-xs font-medium text-gray-600 mb-1">Share image (defaults to hero image)</span>
                                    <ImageInput value={page.ogImage} onChange={(v) => update({ ogImage: v })} />
                                </label>
                            </div>
                        </div>
                    )}
                </div>

                {/* Live preview */}
                <div className={`${mobileView === "preview" ? "" : "hidden"} xl:block`}>
                    <div className="hidden xl:flex justify-end gap-1 mb-2">
                        {[["mobile", FiSmartphone], ["desktop", FiMonitor]].map(([m, Icon]) => (
                            <button key={m} onClick={() => setPreviewMode(m)} className={`p-2 rounded-lg ${previewMode === m ? "bg-indigo-100 text-indigo-700" : "text-gray-400 hover:bg-gray-100"}`} aria-label={`${m} preview`}>
                                <Icon />
                            </button>
                        ))}
                    </div>
                    <div className="xl:sticky xl:top-4 bg-gray-200 rounded-2xl p-3">
                        <div className={`mx-auto bg-white rounded-xl overflow-y-auto shadow-inner ${previewMode === "mobile" ? "max-w-[390px]" : "w-full"}`} style={{ height: "calc(100vh - 140px)" }}>
                            <LandingRenderer page={page} preview />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
