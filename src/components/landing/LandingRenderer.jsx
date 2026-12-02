"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { FiCheckCircle, FiCheck, FiMinus, FiPlus, FiChevronDown } from "react-icons/fi";
import { PiWhatsappLogoBold } from "react-icons/pi";
import { trackPurchase } from "@/lib/metaPixel";
import { cldImage } from "@/lib/image";

const DELIVERY = [
    { key: "inside_dhaka", label: "ঢাকার মধ্যে", charge: 70 },
    { key: "outside_dhaka", label: "ঢাকার পার্শ্ববর্তী অঞ্চলে", charge: 100 },
    { key: "outside_bangladesh", label: "ঢাকার বাইরে", charge: 130 },
];

const WHATSAPP_NUMBER = "8801822858380";

const unitPrice = (v) => Math.round(v.price - (v.price * (v.discountPercent || 0)) / 100);

const youtubeId = (url = "") => {
    const m = String(url).match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
    return m ? m[1] : null;
};

const scrollToOrder = () => {
    document.getElementById("order")?.scrollIntoView({ behavior: "smooth", block: "start" });
};

function Section({ bg, children, className = "" }) {
    return (
        <section style={bg ? { backgroundColor: bg } : undefined} className={`w-full px-4 py-10 sm:py-14 ${className}`}>
            <div className="max-w-3xl mx-auto">{children}</div>
        </section>
    );
}

function Heading({ children }) {
    if (!children) return null;
    return <h2 className="text-2xl sm:text-3xl font-bold text-center mb-6 leading-snug">{children}</h2>;
}

function CtaButton({ text, theme }) {
    if (!text) return null;
    return (
        <button
            type="button"
            onClick={scrollToOrder}
            style={{ backgroundColor: theme.primaryColor }}
            className="inline-flex items-center justify-center text-white font-bold text-lg px-8 py-3.5 rounded-xl shadow-lg hover:opacity-90 transition animate-pulse hover:animate-none"
        >
            {text}
        </button>
    );
}

/* ---------------- Sections ---------------- */

function Hero({ data, theme }) {
    return (
        <Section bg={data.bgColor} className="text-center">
            {data.heading && <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight mb-4">{data.heading}</h1>}
            {data.subheading && <p className="text-lg opacity-80 mb-6 whitespace-pre-line">{data.subheading}</p>}
            {data.image && <img src={cldImage(data.image, 1200)} alt={data.heading || ""} className="w-full rounded-2xl shadow-md mb-6" />}
            <CtaButton text={data.buttonText} theme={theme} />
        </Section>
    );
}

function TextBlock({ data }) {
    return (
        <Section bg={data.bgColor}>
            <Heading>{data.heading}</Heading>
            {data.body && (
                <p className={`text-lg leading-relaxed whitespace-pre-line ${data.align === "left" ? "text-left" : "text-center"}`}>
                    {data.body}
                </p>
            )}
        </Section>
    );
}

function ImageBlock({ data }) {
    if (!data.url) return null;
    return (
        <Section bg={data.bgColor}>
            <img src={cldImage(data.url, 1200)} alt={data.caption || ""} className="w-full rounded-2xl shadow-md" />
            {data.caption && <p className="text-center text-sm opacity-70 mt-3">{data.caption}</p>}
        </Section>
    );
}

function Gallery({ data }) {
    const images = (data.images || []).filter(Boolean);
    if (!images.length) return null;
    return (
        <Section bg={data.bgColor}>
            <Heading>{data.heading}</Heading>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {images.map((src, i) => (
                    <img key={i} src={cldImage(src, 600)} alt="" loading="lazy" className="w-full aspect-square object-cover rounded-xl shadow-sm" />
                ))}
            </div>
        </Section>
    );
}

function Video({ data }) {
    const id = youtubeId(data.url);
    if (!id) return null;
    return (
        <Section bg={data.bgColor}>
            <Heading>{data.heading}</Heading>
            <div className="relative w-full aspect-video rounded-2xl overflow-hidden shadow-md bg-black">
                <iframe
                    src={`https://www.youtube.com/embed/${id}`}
                    title={data.heading || "video"}
                    className="absolute inset-0 w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                />
            </div>
        </Section>
    );
}

function Features({ data, theme }) {
    const items = (data.items || []).filter(Boolean);
    return (
        <Section bg={data.bgColor}>
            <Heading>{data.heading}</Heading>
            {data.image && <img src={cldImage(data.image, 1200)} alt="" className="w-full rounded-2xl shadow-md mb-6" />}
            <ul className="space-y-3">
                {items.map((item, i) => (
                    <li key={i} className="flex items-start gap-3 bg-white/70 border border-black/5 rounded-xl px-4 py-3 text-lg">
                        <FiCheckCircle className="w-6 h-6 flex-shrink-0 mt-0.5" style={{ color: theme.primaryColor }} />
                        <span>{item}</span>
                    </li>
                ))}
            </ul>
        </Section>
    );
}

function Testimonials({ data }) {
    const items = (data.items || []).filter((t) => t && (t.text || t.image));
    if (!items.length) return null;
    return (
        <Section bg={data.bgColor}>
            <Heading>{data.heading}</Heading>
            <div className="grid sm:grid-cols-2 gap-4">
                {items.map((t, i) => (
                    <div key={i} className="bg-white border border-black/5 rounded-2xl p-5 shadow-sm">
                        {t.image && <img src={cldImage(t.image, 600)} alt="" loading="lazy" className="w-full rounded-xl mb-3" />}
                        {t.text && <p className="leading-relaxed mb-2 whitespace-pre-line">“{t.text}”</p>}
                        {t.name && <p className="font-semibold text-sm opacity-80">— {t.name}</p>}
                    </div>
                ))}
            </div>
        </Section>
    );
}

function Faq({ data }) {
    const items = (data.items || []).filter((f) => f && f.q);
    const [open, setOpen] = useState(0);
    if (!items.length) return null;
    return (
        <Section bg={data.bgColor}>
            <Heading>{data.heading}</Heading>
            <div className="space-y-2">
                {items.map((f, i) => (
                    <div key={i} className="bg-white border border-black/10 rounded-xl overflow-hidden">
                        <button
                            type="button"
                            onClick={() => setOpen(open === i ? -1 : i)}
                            className="w-full flex items-center justify-between gap-3 text-left px-4 py-3 font-semibold"
                        >
                            {f.q}
                            <FiChevronDown className={`w-5 h-5 flex-shrink-0 transition-transform ${open === i ? "rotate-180" : ""}`} />
                        </button>
                        {open === i && <p className="px-4 pb-4 opacity-80 whitespace-pre-line">{f.a}</p>}
                    </div>
                ))}
            </div>
        </Section>
    );
}

function Cta({ data, theme }) {
    return (
        <Section bg={data.bgColor} className="text-center">
            <Heading>{data.heading}</Heading>
            {data.subheading && <p className="text-lg opacity-80 mb-6 whitespace-pre-line">{data.subheading}</p>}
            <CtaButton text={data.buttonText || "এখনই অর্ডার করুন"} theme={theme} />
        </Section>
    );
}

function Countdown({ data, theme }) {
    const end = data.endDate ? new Date(data.endDate).getTime() : 0;
    const [now, setNow] = useState(null);
    useEffect(() => {
        const tick = () => setNow(Date.now());
        const first = setTimeout(tick, 0);
        const t = setInterval(tick, 1000);
        return () => {
            clearTimeout(first);
            clearInterval(t);
        };
    }, []);
    if (!end) return null;
    const left = Math.max(0, end - (now ?? end));
    const parts = [
        ["দিন", Math.floor(left / 86400000)],
        ["ঘণ্টা", Math.floor((left / 3600000) % 24)],
        ["মিনিট", Math.floor((left / 60000) % 60)],
        ["সেকেন্ড", Math.floor((left / 1000) % 60)],
    ];
    return (
        <Section bg={data.bgColor} className="text-center">
            <Heading>{data.heading}</Heading>
            {now !== null && left === 0 ? (
                <p className="text-lg font-semibold opacity-80">{data.expiredText || "অফারটি শেষ হয়ে গেছে"}</p>
            ) : (
                <div className="flex justify-center gap-3">
                    {parts.map(([label, value]) => (
                        <div key={label} className="w-20 rounded-xl py-3 text-white shadow" style={{ backgroundColor: theme.primaryColor }}>
                            <div className="text-3xl font-extrabold tabular-nums">{String(value).padStart(2, "0")}</div>
                            <div className="text-xs opacity-90">{label}</div>
                        </div>
                    ))}
                </div>
            )}
        </Section>
    );
}

/* ---------------- Order form ---------------- */

function OrderForm({ data, page, theme, preview, slug }) {
    const variants = useMemo(() => {
        const list = [];
        (page.products || []).forEach((p) => {
            if (!p || typeof p !== "object") return;
            (p.weights || []).forEach((w, weightIndex) => {
                list.push({
                    key: `${p._id}:${weightIndex}`,
                    productId: p._id,
                    weightIndex,
                    name: `${p.firstName} ${p.lastName || ""}`.trim(),
                    weight: w.weight,
                    image: w.images?.[0] || p.cover_image,
                    price: w.price,
                    discountPercent: w.discountPercent || 0,
                    unit: unitPrice(w),
                    stock: w.stock || 0,
                });
            });
        });
        return list;
    }, [page.products]);

    const [selected, setSelected] = useState({});
    useEffect(() => {
        const first = variants.find((v) => v.stock > 0);
        setSelected(first ? { [first.key]: 1 } : {});
    }, [variants]);

    const [form, setForm] = useState({ customerName: "", customerPhone: "", shippingAddress: "", deliveryArea: "inside_dhaka", notes: "" });
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [order, setOrder] = useState(null);

    const chosen = variants.filter((v) => selected[v.key]);
    const subtotal = chosen.reduce((s, v) => s + v.unit * selected[v.key], 0);
    const delivery = page.freeDelivery ? 0 : DELIVERY.find((d) => d.key === form.deliveryArea)?.charge || 0;
    const total = subtotal + delivery;

    const toggle = (v) => {
        if (v.stock < 1) return;
        setSelected((s) => {
            const next = { ...s };
            if (next[v.key]) delete next[v.key];
            else next[v.key] = 1;
            return next;
        });
    };
    const setQty = (v, q) => setSelected((s) => ({ ...s, [v.key]: Math.max(1, Math.min(v.stock, q)) }));

    const submit = async (e) => {
        e.preventDefault();
        setError("");
        if (!chosen.length) return setError("অন্তত একটি পণ্য নির্বাচন করুন");
        if (!/^01\d{9}$/.test(form.customerPhone.replace(/[\s-]/g, "").replace(/^\+?88/, ""))) {
            return setError("সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন (01XXXXXXXXX)");
        }
        if (preview) return setError("এটি প্রিভিউ — এখান থেকে অর্ডার হবে না।");

        setSubmitting(true);
        try {
            const res = await fetch(`/api/client/landing-page/${slug}/order`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...form,
                    items: chosen.map((v) => ({ productId: v.productId, weightIndex: v.weightIndex, quantity: selected[v.key] })),
                }),
            });
            const json = await res.json();
            if (!json.success) {
                setError(json.message || "অর্ডার করা যায়নি, আবার চেষ্টা করুন");
                return;
            }
            setOrder(json.data);
            try {
                trackPurchase({ orderId: json.data.orderId, totalAmount: json.data.totalAmount, items: json.data.items });
            } catch (_) {}
            document.getElementById("order")?.scrollIntoView({ behavior: "smooth", block: "start" });
        } catch (_) {
            setError("অর্ডার করা যায়নি, ইন্টারনেট সংযোগ চেক করে আবার চেষ্টা করুন");
        } finally {
            setSubmitting(false);
        }
    };

    if (order) {
        const msg = `আসসালামু আলাইকুম, আমি গ্রাম২ঘর-এ একটি অর্ডার করেছি।\n\n📦 অর্ডার আইডি: #${order.orderId}\n👤 নাম: ${order.customerName}\n📱 ফোন: ${order.customerPhone}\n📍 ঠিকানা: ${order.shippingAddress}\n💰 মোট বিল: ৳${order.totalAmount}\n\nদয়া করে অর্ডারটি দ্রুত কনফার্ম করবেন।`;
        return (
            <Section bg={data.bgColor} className="text-center">
                <div id="order" className="scroll-mt-4 bg-white rounded-2xl border border-black/5 shadow-lg p-8">
                    <div className="w-16 h-16 mx-auto rounded-full flex items-center justify-center mb-4" style={{ backgroundColor: theme.primaryColor }}>
                        <FiCheck className="w-8 h-8 text-white" />
                    </div>
                    <h2 className="text-2xl font-bold mb-2">{data.successMessage || "ধন্যবাদ! আপনার অর্ডারটি গ্রহণ করা হয়েছে।"}</h2>
                    <p className="opacity-70 mb-1">অর্ডার আইডি</p>
                    <p className="font-mono text-xl font-bold mb-2">{order.orderId}</p>
                    <p className="mb-6">মোট বিল: <strong>৳{order.totalAmount}</strong> (ক্যাশ অন ডেলিভারি)</p>
                    <a
                        href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-xl shadow"
                    >
                        <PiWhatsappLogoBold className="w-5 h-5" />
                        WhatsApp-এ অর্ডার কনফার্ম করুন
                    </a>
                </div>
            </Section>
        );
    }

    return (
        <Section bg={data.bgColor}>
            <form id="order" onSubmit={submit} className="scroll-mt-4 bg-white rounded-2xl border-2 shadow-lg p-5 sm:p-8" style={{ borderColor: theme.primaryColor }}>
                <Heading>{data.heading || "অর্ডার করতে নিচের ফর্মটি পূরণ করুন"}</Heading>

                {variants.length === 0 ? (
                    <p className="text-center text-red-600 mb-6">
                        {preview ? "Order form-এ দেখানোর জন্য Settings থেকে প্রোডাক্ট যুক্ত করুন।" : "এই মুহূর্তে কোনো পণ্য পাওয়া যাচ্ছে না।"}
                    </p>
                ) : (
                    <div className="space-y-2 mb-6">
                        <p className="font-semibold mb-1">পণ্য নির্বাচন করুন</p>
                        {variants.map((v) => {
                            const isOn = !!selected[v.key];
                            const out = v.stock < 1;
                            return (
                                <div
                                    key={v.key}
                                    onClick={() => toggle(v)}
                                    className={`flex items-center gap-3 p-3 rounded-xl border-2 transition ${out ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
                                    style={{ borderColor: isOn ? theme.primaryColor : "rgba(0,0,0,0.08)" }}
                                >
                                    <span
                                        className="w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0"
                                        style={{ borderColor: theme.primaryColor, backgroundColor: isOn ? theme.primaryColor : "transparent" }}
                                    >
                                        {isOn && <FiCheck className="w-3.5 h-3.5 text-white" />}
                                    </span>
                                    {v.image && <img src={cldImage(v.image, 200)} alt="" className="w-12 h-12 rounded-lg object-cover flex-shrink-0" />}
                                    <div className="flex-1 min-w-0">
                                        <p className="font-semibold truncate">{v.name}</p>
                                        <p className="text-sm opacity-70">
                                            {v.weight}
                                            {out && " — স্টক নেই"}
                                        </p>
                                    </div>
                                    <div className="text-right flex-shrink-0">
                                        {v.discountPercent > 0 && <p className="text-xs line-through opacity-50">৳{v.price}</p>}
                                        <p className="font-bold" style={{ color: theme.primaryColor }}>৳{v.unit}</p>
                                    </div>
                                    {isOn && (
                                        <div className="flex items-center border rounded-lg flex-shrink-0" onClick={(e) => e.stopPropagation()}>
                                            <button type="button" className="p-1.5" onClick={() => setQty(v, selected[v.key] - 1)} aria-label="কমান">
                                                <FiMinus className="w-4 h-4" />
                                            </button>
                                            <span className="w-6 text-center font-semibold tabular-nums">{selected[v.key]}</span>
                                            <button type="button" className="p-1.5" onClick={() => setQty(v, selected[v.key] + 1)} aria-label="বাড়ান">
                                                <FiPlus className="w-4 h-4" />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}

                <div className="grid gap-4 mb-6">
                    <label className="block">
                        <span className="block text-sm font-semibold mb-1">আপনার নাম *</span>
                        <input required value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} className="w-full px-4 py-3 border border-gray-300 rounded-xl" placeholder="পূর্ণ নাম লিখুন" />
                    </label>
                    <label className="block">
                        <span className="block text-sm font-semibold mb-1">মোবাইল নম্বর *</span>
                        <input required type="tel" inputMode="numeric" value={form.customerPhone} onChange={(e) => setForm({ ...form, customerPhone: e.target.value })} className="w-full px-4 py-3 border border-gray-300 rounded-xl" placeholder="01XXXXXXXXX" />
                    </label>
                    <label className="block">
                        <span className="block text-sm font-semibold mb-1">সম্পূর্ণ ঠিকানা *</span>
                        <textarea required rows={2} value={form.shippingAddress} onChange={(e) => setForm({ ...form, shippingAddress: e.target.value })} className="w-full px-4 py-3 border border-gray-300 rounded-xl" placeholder="বাসা/রোড, এলাকা, থানা, জেলা" />
                    </label>
                    {!page.freeDelivery && (
                        <div>
                            <span className="block text-sm font-semibold mb-1">ডেলিভারি এলাকা</span>
                            <div className="grid gap-2">
                                {DELIVERY.map((d) => (
                                    <label key={d.key} className="flex items-center justify-between gap-3 px-4 py-2.5 border border-gray-300 rounded-xl cursor-pointer">
                                        <span className="flex items-center gap-2">
                                            <input type="radio" name="deliveryArea" checked={form.deliveryArea === d.key} onChange={() => setForm({ ...form, deliveryArea: d.key })} style={{ accentColor: theme.primaryColor }} />
                                            {d.label}
                                        </span>
                                        <span className="font-semibold">৳{d.charge}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                <div className="bg-gray-50 rounded-xl p-4 space-y-1.5 mb-5">
                    <div className="flex justify-between"><span>পণ্যের মূল্য</span><span>৳{subtotal}</span></div>
                    <div className="flex justify-between"><span>ডেলিভারি চার্জ</span><span>{page.freeDelivery ? "ফ্রি" : `৳${delivery}`}</span></div>
                    <div className="flex justify-between font-bold text-lg border-t pt-1.5"><span>সর্বমোট</span><span>৳{total}</span></div>
                </div>

                {error && <p className="text-red-600 text-sm mb-3 text-center">{error}</p>}

                <button
                    type="submit"
                    disabled={submitting || variants.length === 0}
                    style={{ backgroundColor: theme.primaryColor }}
                    className="w-full text-white font-bold text-lg py-4 rounded-xl shadow-lg hover:opacity-90 disabled:opacity-50"
                >
                    {submitting ? "অর্ডার হচ্ছে..." : `${data.buttonText || "অর্ডার কনফার্ম করুন"} — ৳${total}`}
                </button>
                <p className="text-center text-sm opacity-60 mt-3">পণ্য হাতে পেয়ে মূল্য পরিশোধ করুন (ক্যাশ অন ডেলিভারি)</p>
            </form>
        </Section>
    );
}

const RENDERERS = {
    hero: Hero,
    text: TextBlock,
    image: ImageBlock,
    gallery: Gallery,
    video: Video,
    features: Features,
    testimonials: Testimonials,
    faq: Faq,
    cta: Cta,
    countdown: Countdown,
    orderForm: OrderForm,
};

export default function LandingRenderer({ page, preview = false }) {
    const theme = {
        primaryColor: page.theme?.primaryColor || "#059669",
        backgroundColor: page.theme?.backgroundColor || "#ffffff",
        textColor: page.theme?.textColor || "#1f2937",
    };
    const sections = page.sections || [];
    const hasOrderForm = sections.some((s) => s.type === "orderForm");

    return (
        <div style={{ backgroundColor: theme.backgroundColor, color: theme.textColor }} className="w-full min-h-full">
            <div className="w-full flex justify-center py-3 border-b border-black/5 bg-white/60">
                <Link href="/" aria-label="Gram2Ghor">
                    <img src="/logo.png" alt="Gram2Ghor" className="h-10 w-auto" />
                </Link>
            </div>

            {sections.map((s, i) => {
                const Comp = RENDERERS[s.type];
                if (!Comp) return null;
                return <Comp key={s._id || i} data={s.data || {}} page={page} theme={theme} preview={preview} slug={page.slug} />;
            })}

            {!hasOrderForm && (page.products || []).length > 0 && (
                <OrderForm data={{}} page={page} theme={theme} preview={preview} slug={page.slug} />
            )}

            <footer className="text-center text-sm opacity-60 py-6">
                © {new Date().getFullYear()} Gram2Ghor
            </footer>
        </div>
    );
}
