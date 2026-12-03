import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { publicProductFilter } from "@/lib/productWizard";

export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);
        const rawQuery = searchParams.get("q") || "";
        const query = rawQuery.trim();

        if (!query || query.length < 1) {
            return NextResponse.json({
                suggestions: [],
                topTags: [],
                results: []
            });
        }

        const cleanTerm = query.replace(/[^\w\s-]/gi, "").trim();
        if (!cleanTerm) {
            return NextResponse.json({
                suggestions: [],
                topTags: [],
                results: []
            });
        }

        const lowerTerm = cleanTerm.toLowerCase();

        // 1. Fetch products matching query by name, shortDescription, manufacturer, sku, or brand name
        const products = await db.product.findMany({
            where: {
                AND: [
                    publicProductFilter,
                    {
                        OR: [
                            { name: { contains: cleanTerm, mode: "insensitive" } },
                            { shortDescription: { contains: cleanTerm, mode: "insensitive" } },
                            { manufacturer: { contains: cleanTerm, mode: "insensitive" } },
                            { sku: { contains: cleanTerm, mode: "insensitive" } },
                            { brand: { is: { name: { contains: cleanTerm, mode: "insensitive" } } } }
                        ]
                    }
                ]
            },
            select: {
                id: true,
                name: true,
                slug: true,
                manufacturer: true,
                shortDescription: true,
                packSize: true,
                pack: true,
                price: true,
                mrp: true,
                discount: true,
                imageUrl: true,
                brand: {
                    select: {
                        name: true
                    }
                },
                category: {
                    select: {
                        name: true,
                        slug: true
                    }
                }
            },
            take: 30
        });

        // 2. Score and sort products
        const scored = products.map((p) => {
            const nameLower = (p.name || "").toLowerCase();
            const brandLower = (p.brand?.name || "").toLowerCase();
            const descLower = (p.shortDescription || "").toLowerCase();

            let score = 0;
            if (nameLower === lowerTerm) score = 100;
            else if (nameLower.startsWith(lowerTerm)) score = 80;
            else if (nameLower.includes(lowerTerm)) score = 60;
            else if (brandLower.includes(lowerTerm)) score = 40;
            else if (descLower.includes(lowerTerm)) score = 30;
            else score = 20;

            return {
                ...p,
                _score: score
            };
        });

        scored.sort((a, b) => {
            if (b._score !== a._score) return b._score - a._score;
            return a.name.localeCompare(b.name);
        });

        // Extract quick tags (e.g. Febuget, Fenofibrate, Ferric)
        const topTags = Array.from(
            new Set(
                scored.map((p) => {
                    // Take first 1 or 2 words from name
                    const words = p.name.split(" ");
                    return words[0];
                })
            )
        ).slice(0, 5);

        // Build comparison pairs or substitute cards matching PlatinumRx structure:
        // header: Composition/Salt (e.g., Febuxostat 40mg or category/salt)
        // masterItemData ("You Searched"): image, name, manufacturer, packInfo, mrp
        // substituteItemData ("Top Substitute"): image, name, manufacturer, packInfo, price, mrp, discountPercentage, savePercentage
        const results = scored.slice(0, 6).map((item, idx) => {
            const itemMrp = item.mrp ? Number(item.mrp) : item.price ? Math.round(Number(item.price) * 1.6) : 0;
            const itemPrice = item.price ? Number(item.price) : 0;
            const discountPct = itemMrp > itemPrice && itemMrp > 0 ?
                Math.round(((itemMrp - itemPrice) / itemMrp) * 100) :
                item.discount ? Number(item.discount) : 0;

            // Extract salt / composition header (from shortDescription or clean name)
            let saltHeader = item.shortDescription?.split("—")[0]?.trim() || item.name;
            if (saltHeader.length > 35) {
                saltHeader = saltHeader.slice(0, 35).trim() + "...";
            }

            // If we have a lower-price product in the dataset that can serve as top substitute
            const cheaperAlternative = scored.find(
                (alt) => alt.id !== item.id && alt.price && Number(alt.price) < itemPrice
            );

            const hasSubstitute = Boolean(cheaperAlternative || (discountPct >= 15));

            return {
                id: item.id,
                saltHeader: saltHeader,
                masterItemData: {
                    id: item.id,
                    displayName: item.name,
                    slug: item.slug,
                    manufacturerName: item.manufacturer || item.brand?.name || "Verified Pharma",
                    packInfo: item.packSize || item.pack || "Strip of 10 tablets",
                    mrp: itemMrp,
                    price: itemPrice,
                    imageUrl: item.imageUrl
                },
                hasSubstitute: hasSubstitute,
                substituteItemData: cheaperAlternative ? {
                    id: cheaperAlternative.id,
                    displayName: cheaperAlternative.name,
                    slug: cheaperAlternative.slug,
                    manufacturerName: cheaperAlternative.manufacturer || cheaperAlternative.brand?.name || "Dr. Morepen Ltd.",
                    packInfo: cheaperAlternative.packSize || cheaperAlternative.pack || "Strip of 10 tablets",
                    price: Number(cheaperAlternative.price),
                    mrp: cheaperAlternative.mrp ? Number(cheaperAlternative.mrp) : Math.round(Number(cheaperAlternative.price) * 1.7),
                    discountPercentage: Math.max(10, Math.round(((Number(cheaperAlternative.mrp || cheaperAlternative.price * 1.7) - Number(cheaperAlternative.price)) / Number(cheaperAlternative.mrp || cheaperAlternative.price * 1.7)) * 100)),
                    savePercentage: itemPrice > 0 ? Math.round(((itemPrice - Number(cheaperAlternative.price)) / itemPrice) * 100) : 50,
                    imageUrl: cheaperAlternative.imageUrl
                } : {
                    // Self-discounted substitute
                    id: item.id,
                    displayName: item.name,
                    slug: item.slug,
                    manufacturerName: item.manufacturer || item.brand?.name || "Davai24 Verified",
                    packInfo: item.packSize || item.pack || "Strip of 10 tablets",
                    price: itemPrice,
                    mrp: itemMrp,
                    discountPercentage: discountPct || 50,
                    savePercentage: discountPct || 50,
                    imageUrl: item.imageUrl
                }
            };
        });

        const suggestions = scored.slice(0, 8).map((p) => ({
            id: p.id,
            name: p.name,
            slug: p.slug,
            brand: p.brand?.name || null,
            composition: p.shortDescription || null,
            packSize: p.packSize || p.pack || null,
            price: p.price ? Number(p.price) : null,
            mrp: p.mrp ? Number(p.mrp) : null
        }));

        const res = NextResponse.json({
            suggestions,
            topTags,
            results
        });

        res.headers.set("Cache-Control", "public, max-age=15, stale-while-revalidate=45");
        return res;
    } catch (error) {
        console.error("Error in /api/medicines/search:", error);
        return NextResponse.json({ suggestions: [], topTags: [], results: [], error: "Search failed" }, { status: 500 });
    }
}
