import { cookies } from "next/headers";
import SlugShell from "../components/SlugShell";

interface DecodedToken {
  id?: string | number;
  email?: string;
  username?: string;
  name?: string;
  role?: string;
  slug?: string;
  plan?: string;
  exp?: number;
}

async function safeFetchJson<T>(url: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return fallback;
    return (await res.json()) as T;
  } catch {
    return fallback;
  }
}

async function getFullBarberData(slug: string) {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!baseUrl || !slug) {
    return { shop: null, custom: null, hours: [] };
  }

  const [shop, custom, hours] = await Promise.all([
    safeFetchJson(`${baseUrl}/barbershops/${slug}`, null),
    safeFetchJson(`${baseUrl}/barbershops/${slug}/customization`, null),
    safeFetchJson<any[]>(`${baseUrl}/barbershops/${slug}/hours`, []),
  ]);

  return {
    shop,
    custom,
    hours: Array.isArray(hours) ? hours : [],
  };
}

function decodeJwtPayload(token: string): DecodedToken | null {
  try {
    const parts = token.split(".");
    if (parts.length < 2 || !parts[1]) return null;

    const json = Buffer.from(parts[1], "base64url").toString("utf8");
    const decoded = JSON.parse(json) as DecodedToken;

    if (decoded.exp && decoded.exp * 1000 <= Date.now()) {
      return null;
    }

    return decoded;
  } catch {
    return null;
  }
}

export default async function BarberLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getFullBarberData(slug);

  const cookieStore = await cookies();
  const token = cookieStore.get("barber.token")?.value || "";
  const user = token ? decodeJwtPayload(token) : null;

  return (
    <SlugShell
      shop={data.shop}
      custom={data.custom}
      hours={data.hours}
      user={user}
    >
      {children}
    </SlugShell>
  );
}