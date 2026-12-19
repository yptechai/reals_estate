import { NextResponse } from "next/server";
import {
  evaluateListingPublishGates,
  listingCreateSchema,
} from "@/modules/listings/validation";
import { appendAuditLog, getDemoStore } from "@/shared/store/demo-store";
import { getSessionUser } from "@/shared/auth/session";
import { rupeesToPaise } from "@/shared/utils/money";

export async function GET() {
  const store = getDemoStore();
  const session = await getSessionUser();
  const seller =
    (session && store.sellers.find((s) => s.userId === session.id || s.phone === session.phone)) ??
    store.sellers[0];

  // For demo visibility, show seller's listings (never buyer contact details!)
  const listings = store.listings.filter((l) => l.sellerId === seller.userId || !session);

  return NextResponse.json({
    seller,
    listings: listings.slice(0, 50),
    appSettings: {
      enablePlots: store.appSettings.enable_plots,
      minListingPhotos: store.appSettings.min_listing_photos,
      listingExpiryDays: store.appSettings.listing_expiry_days,
    },
    activeSellerTemplate: store.agreementTemplates.find((t) => t.type === "SELLER" && t.isActive) ?? null,
    microMarkets: store.microMarkets.map((m) => ({ slug: m.slug, name: m.name })),
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const saveAsDraft = Boolean(body.saveAsDraft);
    const parsed = listingCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid listing data." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const store = getDemoStore();
    const session = await getSessionUser();
    const seller =
      (session && store.sellers.find((s) => s.userId === session.id || s.phone === session.phone)) ??
      store.sellers[0];

    const mm = store.microMarkets.find((m) => m.slug === data.microMarketSlug);
    if (!mm) {
      return NextResponse.json({ error: "Selected micro-market not found." }, { status: 400 });
    }

    if (data.propertyType === "PLOT" && !store.appSettings.enable_plots) {
      return NextResponse.json(
        { error: "Plot listings are disabled (ENABLE_PLOTS is OFF)." },
        { status: 403 }
      );
    }

    if (!saveAsDraft) {
      const gate = evaluateListingPublishGates({
        sellerKycStatus: seller.kycStatus,
        sellerSubtype: seller.subtype,
        propertyType: data.propertyType,
        possessionStatus: data.possessionStatus,
        reraNo: data.reraNo,
        photoCount: data.photos.length,
        minPhotos: store.appSettings.min_listing_photos,
        sellerTermsAccepted: data.acceptSellerTerms,
        enablePlots: store.appSettings.enable_plots,
      });

      if (!gate.canSubmit) {
        return NextResponse.json(
          { error: gate.reasons[0], reasons: gate.reasons },
          { status: 400 }
        );
      }
    }

    const now = new Date().toISOString();
    const listingId = `lst-${Date.now()}`;
    const activeTpl = store.agreementTemplates.find((t) => t.type === "SELLER" && t.isActive);

    const newListing = {
      id: listingId,
      sellerId: seller.userId,
      sellerName: seller.name,
      sellerType: seller.subtype,
      propertyType: data.propertyType,
      title: data.title,
      bhk: data.bhk ?? null,
      carpetAreaSqft: data.carpetAreaSqft ?? null,
      superAreaSqft: data.superAreaSqft ?? null,
      pricePaise: rupeesToPaise(data.priceRupees),
      floor: data.floor ?? null,
      totalFloors: data.totalFloors ?? null,
      ageYears: data.ageYears ?? null,
      furnishing: data.furnishing ?? null,
      facing: data.facing ?? null,
      parking: data.parking ?? null,
      societyName: data.societyName,
      microMarketSlug: mm.slug,
      microMarketName: mm.name,
      address: data.address,
      flatNumber: data.flatNumber ?? null,
      lat: data.lat ?? 21.1702,
      lng: data.lng ?? 72.8311,
      ownershipType: data.ownershipType,
      possessionStatus: data.possessionStatus,
      reraNo: data.reraNo ?? null,
      reraCheckedAt: null,
      reraCheckedBy: null,
      descriptionEn: data.descriptionEn,
      descriptionGu: data.descriptionGu ?? "",
      descriptionHi: data.descriptionHi ?? "",
      photos: data.photos,
      privateDocs: data.privateDocs.map((d, idx) => ({
        id: `doc-${Date.now()}-${idx}`,
        docType: d.docType,
        fileName: d.fileName,
        privatePath: `private://listing-docs/${seller.userId}/${listingId}/${d.fileName.replace(/[^a-zA-Z0-9._-]/g, "_")}`,
        createdAt: now,
      })),
      status: saveAsDraft ? ("DRAFT" as const) : ("PENDING_VERIFICATION" as const),
      reviewComment: null,
      verified: false,
      verifiedAt: null,
      expiresAt: null,
      isDemo: true,
      plotFields: data.plotFields ? (data.plotFields as unknown as Record<string, unknown>) : null,
      checks: [],
      sellerTermsVersion: data.acceptSellerTerms ? (activeTpl?.version ?? "v1.0-placeholder") : null,
      sellerTermsAcceptedAt: data.acceptSellerTerms ? now : null,
      createdAt: now,
      updatedAt: now,
    };

    store.listings.unshift(newListing);

    appendAuditLog({
      actorId: seller.userId,
      actorRole: session?.role ?? "SELLER",
      action: saveAsDraft ? "LISTING_DRAFT_CREATED" : "LISTING_SUBMITTED_FOR_VERIFICATION",
      entity: "listings",
      entityId: newListing.id,
      before: null,
      after: {
        status: newListing.status,
        propertyType: newListing.propertyType,
        pricePaise: newListing.pricePaise,
        sellerTermsVersion: newListing.sellerTermsVersion,
      },
    });

    return NextResponse.json({ ok: true, listing: newListing }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create listing." },
      { status: 500 }
    );
  }
}
