import "server-only";

/** Best-effort reverse geocode via OpenStreetMap Nominatim. Never throws. */
export async function reverseGeocode(lat: number, lng: number): Promise<string | undefined> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 2500);
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=18&addressdetails=1&lat=${lat}&lon=${lng}`;
    const res = await fetch(url, {
      headers: { "User-Agent": "gbami-prototype/0.1", "Accept-Language": "en" },
      signal: ctrl.signal,
    });
    if (!res.ok) return undefined;
    const j = await res.json();
    const a = j.address ?? {};
    const parts = [
      j.name || a.amenity || a.building || a.shop,
      a.road,
      a.suburb || a.neighbourhood || a.quarter,
      a.city || a.town || a.state,
    ].filter(Boolean);
    return [...new Set(parts)].slice(0, 4).join(", ") || undefined;
  } catch {
    return undefined;
  } finally {
    clearTimeout(t);
  }
}
