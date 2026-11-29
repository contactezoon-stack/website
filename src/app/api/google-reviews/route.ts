import { NextResponse } from "next/server";

const GOOGLE_MAPS_URL = "https://maps.google.com/?cid=7474591436681583481";

export async function GET() {
  const featurableId = process.env.FEATURABLE_WIDGET_ID;
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  let placeId = process.env.GOOGLE_PLACE_ID;

  // 1. Check Featurable first if configured
  if (featurableId) {
    try {
      const endpoints = [
        `https://api.featurable.com/v2/widgets/${featurableId}`,
        `https://featurable.com/api/v2/widgets/${featurableId}`,
        `https://api.featurable.com/api/v1/widgets/${featurableId}`,
      ];

      for (const endpoint of endpoints) {
        const res = await fetch(endpoint, {
          next: { revalidate: 43200 },
          headers: { Accept: "application/json" },
        });

        if (res.ok) {
          const data = await res.json();
          const rawReviews =
            data.reviews ||
            data.data?.reviews ||
            (Array.isArray(data) ? data : []);

          if (Array.isArray(rawReviews) && rawReviews.length > 0) {
            const parsedReviews = rawReviews.map(
              (rev: Record<string, unknown>, idx: number) => ({
                id: String(rev.id || `feat-${idx}`),
                authorName: String(
                  rev.author_name || rev.name || rev.authorName || "عميل موثق"
                ),
                authorPhotoUrl:
                  (rev.profile_photo_url ||
                    rev.authorPhotoUrl ||
                    rev.avatar ||
                    null) as string | null,
                rating: Number(rev.rating || 5),
                relativeTimeDescription: String(
                  rev.relative_time_description ||
                    rev.relativeTimeDescription ||
                    rev.timeAgo ||
                    ""
                ),
                text: String(rev.text || rev.comment || rev.content || ""),
                badge: "Google Maps",
                isGoogleVerified: true,
              })
            );

            return NextResponse.json({
              source: "featurable_live",
              isConfigured: true,
              rating:
                typeof (data.rating ?? data.averageRating) === "number"
                  ? data.rating ?? data.averageRating
                  : null,
              totalReviews:
                typeof (
                  data.total_reviews ??
                  data.totalReviews ??
                  data.user_ratings_total
                ) === "number"
                  ? data.total_reviews ??
                    data.totalReviews ??
                    data.user_ratings_total
                  : null,
              googleMapsUrl: data.google_maps_url || GOOGLE_MAPS_URL,
              reviews: parsedReviews,
            });
          }
        }
      }
    } catch (err) {
      console.error("Featurable reviews fetch error:", err);
    }
  }

  // 2. Check Google Places API if configured
  if (apiKey) {
    try {
      if (!placeId) {
        const findRes = await fetch(
          `https://maps.googleapis.com/maps/api/place/findplacefromtext/json?input=${encodeURIComponent(
            "مكتب كفاءة للاستقدام عنيزة"
          )}&inputtype=textquery&fields=place_id&key=${apiKey}`
        );
        if (findRes.ok) {
          const findData = await findRes.json();
          if (findData.candidates?.[0]?.place_id) {
            placeId = findData.candidates[0].place_id;
          }
        }
      }

      if (placeId) {
        const res = await fetch(
          `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=name,rating,user_ratings_total,reviews,url&language=ar&key=${apiKey}`,
          { next: { revalidate: 43200 } }
        );

        if (res.ok) {
          const data = await res.json();
          if (data.status === "OK" && data.result) {
            const rawLive = Array.isArray(data.result.reviews)
              ? data.result.reviews
              : [];
            const liveReviews = rawLive.map(
              (rev: Record<string, unknown>, idx: number) => ({
                id: `google-${idx}-${String(rev.time ?? idx)}`,
                authorName: String(rev.author_name || "عميل موثق"),
                authorPhotoUrl: (rev.profile_photo_url || null) as string | null,
                rating: Number(rev.rating || 5),
                relativeTimeDescription: String(
                  rev.relative_time_description || ""
                ),
                text: String(rev.text || ""),
                badge: "Google Maps",
                isGoogleVerified: true,
              })
            );

            return NextResponse.json({
              source: "google_live",
              isConfigured: true,
              placeId,
              rating:
                typeof data.result.rating === "number"
                  ? data.result.rating
                  : null,
              totalReviews:
                typeof data.result.user_ratings_total === "number"
                  ? data.result.user_ratings_total
                  : null,
              googleMapsUrl: data.result.url || GOOGLE_MAPS_URL,
              reviews: liveReviews,
            });
          }
        }
      }
    } catch (error) {
      console.error("Error fetching Google Reviews:", error);
    }
  }

  // Unconfigured or live fetch unavailable: never return static/fabricated reviews
  return NextResponse.json({
    source: "unconfigured",
    isConfigured: false,
    rating: null,
    totalReviews: null,
    googleMapsUrl: GOOGLE_MAPS_URL,
    reviews: [],
  });
}
