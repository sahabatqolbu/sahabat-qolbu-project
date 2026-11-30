const PRODUCTION_API_BASE_URL = "https://api.sahabatqolbu.com/api";
const DEVELOPMENT_API_BASE_URL = "http://localhost:5000/api";

const DEFAULT_API_BASE_URL =
  process.env.NODE_ENV === "production"
    ? PRODUCTION_API_BASE_URL
    : process.env.NEXT_PUBLIC_API_URL || DEVELOPMENT_API_BASE_URL;

const normalizeApiBaseUrl = (value: string) => value.replace(/\/+$/, "");

const API_BASE_URL = normalizeApiBaseUrl(DEFAULT_API_BASE_URL);
const API_ORIGIN = (() => {
  try {
    return new URL(API_BASE_URL).origin;
  } catch {
    return process.env.NODE_ENV === "production"
      ? "https://api.sahabatqolbu.com"
      : "http://localhost:5000";
  }
})();

type ApiEnvelope<T> = {
  success: boolean;
  message: string;
  data: T;
};

type BackendPagination = {
  total?: number;
  page?: number;
  limit?: number;
  totalPages?: number;
};

type BackendPackageImage = {
  imageUrl?: string | null;
  isPrimary?: boolean | null;
};

type BackendMasterImage = {
  id: number;
  imageUrl: string;
  caption?: string | null;
  sortOrder?: number | null;
};

type BackendHotel = {
  id?: number | null;
  name?: string | null;
  starRating?: number | null;
  distanceToHaram?: number | null;
  facilities?: string | null;
  imageUrl?: string | null;
  city?: string | null;
  address?: string | null;
  description?: string | null;
  mapUrl?: string | null;
  videoUrls?: string[] | string | null;
  images?: BackendMasterImage[] | null;
};

type BackendAirline = {
  id?: number | null;
  code?: string | null;
  name?: string | null;
  logo?: string | null;
  country?: string | null;
  description?: string | null;
  facilities?: string | null;
  videoUrls?: string[] | string | null;
  images?: BackendMasterImage[] | null;
};

type BackendItineraryItem = {
  day?: number | null;
  dayNumber?: number | null;
  title?: string | null;
  activities?: string[] | string | null;
  description?: string | null;
};

type BackendAirport = {
  id?: number | null;
  name?: string | null;
  code?: string | null;
  city?: string | null;
};

type BackendPackageOption = {
  id: number;
  name?: string | null;
  hotelMakkah?: BackendHotel | null;
  hotelMadinah?: BackendHotel | null;
  priceDouble?: string | number | null;
  priceTriple?: string | number | null;
  priceQuad?: string | number | null;
  priceQuint?: string | number | null;
  isDefault?: boolean | null;
  isActive?: boolean | null;
  sortOrder?: number | null;
  images?: BackendPackageImage[] | null;
};

type BackendPackage = {
  id: number;
  code?: string | null;
  name?: string | null;
  type?: string | null;
  duration?: number | null;
  departureDate?: string | null;
  returnDate?: string | null;
  price?: string | number | null;
  discountPrice?: string | number | null;
  priceDouble?: string | number | null;
  priceTriple?: string | number | null;
  priceQuad?: string | number | null;
  priceQuint?: string | number | null;
  totalSeats?: number | null;
  bookedSeats?: number | null;
  description?: string | null;
  facilities?: string | null;
  excludedFacilities?: string | null;
  notes?: string | null;
  registrationRequirements?: string | null;
  termsConditions?: string | null;
  registrationSteps?: string | null;
  itineraryPdf?: string | null;
  itinerary?: BackendItineraryItem[] | null;
  hotelMakkah?: BackendHotel | null;
  hotelMadinah?: BackendHotel | null;
  airline?: BackendAirline | null;
  departureAirport?: BackendAirport | null;
  arrivalAirport?: BackendAirport | null;
  returnAirport?: BackendAirport | null;
  options?: BackendPackageOption[] | null;
  images?: BackendPackageImage[] | null;
  isPublished?: boolean | null;
  isActive?: boolean | null;
  isPinned?: boolean | null;
  pinnedOrder?: number | null;
  bookingStatus?:
    | "OPEN"
    | "CLOSED"
    | "SOLD_OUT"
    | "COMING_SOON"
    | string
    | null;
  bookingStatusLabel?: string | null;
  isBookable?: boolean | null;
  daysUntilDeparture?: number | null;
  remainingSeats?: number | null;
  showTotalSeats?: boolean | null;
  createdAt?: string | null;
  updatedAt?: string | null;
};

type PublicPackagesPayload = {
  packages: BackendPackage[];
  pagination?: BackendPagination;
};

type BackendAgentLanding = {
  slug: string;
  agent: {
    id: number;
    fullName: string;
    nickname?: string | null;
    city?: string | null;
    province?: string | null;
    profilePhoto?: string | null;
    landingLogo?: string | null;
    landingPrimaryColor?: string | null;
    landingAccentColor?: string | null;
    currentStar?: number | null;
    totalClosing?: number | null;
    totalJamaah?: number | null;
    currentLevel?: {
      id: number;
      name: string;
    } | null;
  };
  cta?: {
    whatsapp?: string | null;
    email?: string | null;
  };
  socials?: {
    instagram?: string | null;
    facebook?: string | null;
    tiktok?: string | null;
    youtube?: string | null;
  };
};

export type MarketingPackageType = "UMRAH" | "UMRAH_PLUS" | "UMRAH_RAMADHAN";

export interface MarketingPackageOption {
  id: number;
  name: string;
  hotelMakkah?: MarketingPackage["hotelMakkah"];
  hotelMadinah?: MarketingPackage["hotelMadinah"];
  priceDouble?: string;
  priceTriple?: string;
  priceQuad?: string;
  priceQuint?: string;
  isDefault?: boolean;
  isActive?: boolean;
  gallery?: string[];
}

export interface MarketingPackage {
  id: number;
  slug: string;
  code: string;
  name: string;
  type: MarketingPackageType;
  duration: number;
  departureDate: string;
  returnDate: string;
  airline: {
    id?: number;
    name: string;
    logo?: string;
    code?: string;
    country?: string;
    description?: string;
    facilities?: string[];
    videoUrls?: string[];
    gallery?: string[];
  };
  route?: {
    arrivalCode?: string;
    returnCode?: string;
    code?: string;
    arrivalCity?: string;
    returnCity?: string;
  };
  hotelMakkah: {
    id?: number;
    name: string;
    starRating: number;
    distanceToHaram?: string;
    facilities?: string[];
    imageUrl?: string;
    city?: string;
    address?: string;
    description?: string;
    mapUrl?: string;
    videoUrls?: string[];
    gallery?: string[];
  };
  hotelMadinah?: {
    id?: number;
    name: string;
    starRating: number;
    distanceToMasjid?: string;
    facilities?: string[];
    imageUrl?: string;
    city?: string;
    address?: string;
    description?: string;
    mapUrl?: string;
    videoUrls?: string[];
    gallery?: string[];
  };
  priceQuad: string;
  priceTriple?: string;
  priceDouble: string;
  originalPrice?: string;
  discountedPrice?: string;
  totalSeats: number;
  bookedSeats: number;
  remainingSeats?: number;
  showTotalSeats?: boolean;
  bookingStatus?: "OPEN" | "CLOSED" | "SOLD_OUT" | "COMING_SOON" | string;
  bookingStatusLabel?: string;
  isBookable?: boolean;
  daysUntilDeparture?: number;
  createdAt?: string;
  updatedAt?: string;
  image?: string;
  gallery?: string[];
  options?: MarketingPackageOption[];
  featured?: boolean;
  isPinned?: boolean;
  pinnedOrder?: number;
  description?: string;
  included?: string[];
  excluded?: string[];
  itinerary?: {
    day: number;
    title: string;
    activities: string[];
  }[];
  itineraryPdf?: string;
  documents?: string[];
  terms?: string[];
  registrationRequirements?: string[];
  termsConditions?: string[];
  registrationSteps?: string[];
  backendType?: string;
}

export type PackageScheduleStatus = "CHECK_SEAT" | "SOLD_OUT" | "CLOSED";

export interface PublicPackageScheduleItem {
  id: number;
  departureDate: string;
  duration: number | null;
  airlineId: number;
  airline: { id: number; name: string; code: string; logo?: string | null } | null;
  arrivalAirport: { id: number; name: string; code: string; city: string } | null;
  returnAirport: { id: number; name: string; code: string; city: string } | null;
  route: string;
  hotelMakkahLabel: string;
  hotelMadinahLabel: string;
  hotelMakkah?: { id: number; name: string; city: string } | null;
  hotelMadinah?: { id: number; name: string; city: string } | null;
  priceQuad: string;
  priceTriple: string;
  priceDouble: string;
  note?: string | null;
  status: PackageScheduleStatus;
  effectiveStatus: PackageScheduleStatus;
  sortOrder: number;
}

export interface PublicPackageScheduleList {
  id: number;
  name: string;
  month: string;
  subtitle?: string | null;
  note?: string | null;
  items: PublicPackageScheduleItem[];
}

export interface PublicAgentLanding {
  slug: string;
  agent: {
    id: number;
    fullName: string;
    nickname?: string | null;
    city?: string | null;
    province?: string | null;
    profilePhoto?: string;
    landingLogo?: string;
    landingPrimaryColor?: string | null;
    landingAccentColor?: string | null;
    currentStar: number;
    totalClosing: number;
    totalJamaah: number;
    currentLevel?: {
      id: number;
      name: string;
    } | null;
  };
  cta: {
    whatsapp?: string | null;
    email?: string | null;
  };
  socials: {
    instagram?: string | null;
    facebook?: string | null;
    tiktok?: string | null;
    youtube?: string | null;
  };
}

const resolveApiUrl = (path: string) =>
  `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;

export const slugifyPackageName = (value: unknown) =>
  String(value || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");

const toNonEmptyString = (value: unknown, fallback = "") => {
  const normalized = String(value ?? "").trim();
  return normalized || fallback;
};

const toNumber = (value: unknown, fallback = 0) => {
  const normalized =
    typeof value === "number" ? value : Number.parseFloat(String(value ?? ""));
  return Number.isFinite(normalized) ? normalized : fallback;
};

const calculateInclusiveDuration = (
  departureDate?: string | null,
  returnDate?: string | null,
) => {
  if (!departureDate || !returnDate) return 0;
  const departure = new Date(departureDate);
  const returning = new Date(returnDate);
  const diffDays = Math.ceil(
    (returning.getTime() - departure.getTime()) / (1000 * 60 * 60 * 24),
  );
  return diffDays >= 0 ? diffDays + 1 : 0;
};

export const resolveAssetUrl = (value?: string | null) => {
  if (!value) return undefined;
  if (/^https?:\/\//i.test(value)) return value;
  if (value.startsWith("//")) return `https:${value}`;
  if (value.startsWith("/")) return `${API_ORIGIN}${value}`;
  return `${API_ORIGIN}/${value.replace(/^\/+/, "")}`;
};

const parseStringList = (value?: string | string[] | null) => {
  if (Array.isArray(value)) {
    const items = value
      .map((item) => String(item || "").trim())
      .filter(Boolean);
    return items.length ? items : undefined;
  }

  const text = String(value || "").trim();
  if (!text) return undefined;

  try {
    const parsed = JSON.parse(text);
    if (Array.isArray(parsed)) {
      const items = parsed
        .map((item) => String(item || "").trim())
        .filter(Boolean);
      if (items.length) return items;
    }
  } catch {
    // Ignore non-JSON values.
  }

  const multilineItems = text
    .split(/\r?\n|•/)
    .map((item) => item.replace(/^[-*\s]+/, "").trim())
    .filter(Boolean);

  if (multilineItems.length > 1) {
    return multilineItems;
  }

  const semicolonItems = text
    .split(";")
    .map((item) => item.trim())
    .filter(Boolean);

  if (semicolonItems.length > 1) {
    return semicolonItems;
  }

  return [text];
};

const parseActivities = (
  value?: string[] | string | null,
  description?: string | null,
) => {
  const list = parseStringList(value);
  if (list?.length) return list;

  const descriptionText = toNonEmptyString(description);
  return descriptionText ? [descriptionText] : [];
};

const mapPackageType = (
  rawType?: string | null,
  packageName?: string | null,
): MarketingPackageType => {
  const normalizedName = String(packageName || "").toLowerCase();
  const normalizedType = String(rawType || "").toUpperCase();

  if (normalizedName.includes("ramadhan")) {
    return "UMRAH_RAMADHAN";
  }

  if (
    normalizedName.includes("plus") ||
    normalizedName.includes("turki") ||
    normalizedName.includes("dubai") ||
    normalizedType === "EXTREME" ||
    normalizedType === "LA"
  ) {
    return "UMRAH_PLUS";
  }

  return "UMRAH";
};

const formatDistance = (distance: unknown, destination: string) => {
  const meters = toNumber(distance, 0);
  return meters > 0 ? `${meters}m dari ${destination}` : undefined;
};

const mapHotel = (
  hotel: BackendHotel | null | undefined,
  destination: "Masjidil Haram" | "Masjid Nabawi",
) => {
  if (!hotel?.name) {
    return undefined;
  }

  const mapped = {
    id: hotel.id || undefined,
    name: hotel.name,
    starRating: toNumber(hotel.starRating, 0),
    facilities: parseStringList(hotel.facilities),
    imageUrl: resolveAssetUrl(hotel.imageUrl),
    city: toNonEmptyString(hotel.city),
    address: toNonEmptyString(hotel.address),
    description: toNonEmptyString(hotel.description),
    mapUrl: toNonEmptyString(hotel.mapUrl),
    videoUrls: parseStringList(hotel.videoUrls),
    gallery: (hotel.images || [])
      .map((image) => resolveAssetUrl(image.imageUrl))
      .filter((value): value is string => Boolean(value)),
  };

  if (destination === "Masjidil Haram") {
    return {
      ...mapped,
      distanceToHaram: formatDistance(hotel.distanceToHaram, destination),
    };
  }

  return {
    ...mapped,
    distanceToMasjid: formatDistance(hotel.distanceToHaram, destination),
  };
};

const getLowestPositivePrice = (
  values: Array<string | number | null | undefined>,
) => {
  const prices = values
    .map((value) => toNumber(value, 0))
    .filter((value) => value > 0);
  return prices.length > 0 ? Math.min(...prices) : 0;
};

const getOptionGallery = (option?: BackendPackageOption | null) =>
  (option?.images || [])
    .map((image) => resolveAssetUrl(image.imageUrl))
    .filter((value): value is string => Boolean(value));

const mapPackage = (pkg: BackendPackage): MarketingPackage => {
  const activeOptions = (pkg.options || []).filter(
    (option) => option.isActive !== false,
  );
  const defaultOption =
    activeOptions.find((option) => option.isDefault) || activeOptions[0];
  const quadPrice =
    getLowestPositivePrice([pkg.priceQuad]) ||
    toNumber(pkg.discountPrice ?? pkg.price, 0);
  const triplePrice = getLowestPositivePrice([pkg.priceTriple]) || quadPrice;
  const doublePrice =
    getLowestPositivePrice([pkg.priceDouble]) ||
    toNumber(pkg.price, quadPrice) ||
    quadPrice;
  const currentPrice = quadPrice;
  const originalPrice = toNumber(pkg.price, currentPrice);
  const packageGallery = (pkg.images || [])
    .map((image) => resolveAssetUrl(image.imageUrl))
    .filter((value): value is string => Boolean(value));
  const gallery = packageGallery;
  const primaryImage = gallery[0];
  const itinerary = Array.isArray(pkg.itinerary)
    ? pkg.itinerary
        .map((item, index) => ({
          day: toNumber(item.day ?? item.dayNumber, index + 1),
          title: toNonEmptyString(item.title, `Hari ${index + 1}`),
          activities: parseActivities(item.activities, item.description),
        }))
        .filter((item) => item.activities.length > 0 || item.title)
    : undefined;

  const name = toNonEmptyString(pkg.name, "Paket Umroh");
  const slug = slugifyPackageName(name || `paket-${pkg.id}`);
  const departureDate = toNonEmptyString(pkg.departureDate);
  const returnDate = toNonEmptyString(pkg.returnDate);
  const inclusiveDuration = calculateInclusiveDuration(
    departureDate,
    returnDate,
  );

  return {
    id: pkg.id,
    slug,
    code: toNonEmptyString(pkg.code, `PKG-${pkg.id}`),
    name,
    type: mapPackageType(pkg.type, pkg.name),
    duration: inclusiveDuration || toNumber(pkg.duration, 0),
    departureDate,
    returnDate,
    airline: {
      id: pkg.airline?.id || undefined,
      code: toNonEmptyString(pkg.airline?.code),
      name: toNonEmptyString(pkg.airline?.name, "Maskapai belum tersedia"),
      logo: resolveAssetUrl(pkg.airline?.logo),
      country: toNonEmptyString(pkg.airline?.country),
      description: toNonEmptyString(pkg.airline?.description),
      facilities: parseStringList(pkg.airline?.facilities),
      videoUrls: parseStringList(pkg.airline?.videoUrls),
      gallery: (pkg.airline?.images || [])
        .map((image) => resolveAssetUrl(image.imageUrl))
        .filter((value): value is string => Boolean(value)),
    },
    route: {
      arrivalCode: toNonEmptyString(pkg.arrivalAirport?.code),
      returnCode: toNonEmptyString(pkg.returnAirport?.code),
      code: [
        toNonEmptyString(pkg.arrivalAirport?.code),
        toNonEmptyString(pkg.returnAirport?.code),
      ]
        .filter(Boolean)
        .join("-"),
      arrivalCity: toNonEmptyString(
        pkg.arrivalAirport?.city || pkg.arrivalAirport?.name,
      ),
      returnCity: toNonEmptyString(
        pkg.returnAirport?.city || pkg.returnAirport?.name,
      ),
    },
    hotelMakkah: mapHotel(pkg.hotelMakkah, "Masjidil Haram") || {
      name: "Hotel Makkah belum tersedia",
      starRating: 0,
    },
    hotelMadinah: mapHotel(pkg.hotelMadinah, "Masjid Nabawi"),
    priceQuad: String(quadPrice),
    priceTriple: String(triplePrice),
    priceDouble: String(doublePrice),
    originalPrice: String(originalPrice),
    discountedPrice: String(currentPrice),
    totalSeats: toNumber(pkg.totalSeats, 0),
    bookedSeats: toNumber(pkg.bookedSeats, 0),
    remainingSeats: toNumber(
      pkg.remainingSeats,
      Math.max(toNumber(pkg.totalSeats, 0) - toNumber(pkg.bookedSeats, 0), 0),
    ),
    showTotalSeats: pkg.showTotalSeats === true,
    bookingStatus: toNonEmptyString(pkg.bookingStatus, "OPEN"),
    bookingStatusLabel: toNonEmptyString(pkg.bookingStatusLabel, "Tersedia"),
    isBookable: pkg.isBookable !== false,
    daysUntilDeparture: toNumber(pkg.daysUntilDeparture, 9999),
    createdAt: toNonEmptyString(pkg.createdAt),
    updatedAt: toNonEmptyString(pkg.updatedAt),
    image: primaryImage,
    gallery,
    options: activeOptions.map((option, index) => {
      const isDefault = option.id === defaultOption?.id;
      return {
        id: option.id,
        name: toNonEmptyString(option.name, `Pilihan ${index + 1}`),
        hotelMakkah: mapHotel(
          isDefault ? pkg.hotelMakkah : option.hotelMakkah,
          "Masjidil Haram",
        ),
        hotelMadinah: mapHotel(
          isDefault ? pkg.hotelMadinah : option.hotelMadinah,
          "Masjid Nabawi",
        ),
        priceDouble: String(
          isDefault ? doublePrice : toNumber(option.priceDouble, 0),
        ),
        priceTriple: String(
          isDefault ? triplePrice : toNumber(option.priceTriple, 0),
        ),
        priceQuad: String(
          isDefault ? quadPrice : toNumber(option.priceQuad, 0),
        ),
        priceQuint: String(
          isDefault
            ? toNumber(pkg.priceQuint, 0)
            : toNumber(option.priceQuint, 0),
        ),
        isDefault,
        isActive: option.isActive !== false,
        gallery: isDefault ? packageGallery : getOptionGallery(option),
      };
    }),
    featured: false,
    isPinned: Boolean(pkg.isPinned),
    pinnedOrder: typeof pkg.pinnedOrder === "number" ? pkg.pinnedOrder : 0,
    description:
      toNonEmptyString(pkg.description) ||
      "Detail paket akan diinformasikan lebih lanjut oleh tim Sahabat Qolbu.",
    included: parseStringList(pkg.facilities),
    excluded: parseStringList(pkg.excludedFacilities),
    itinerary,
    itineraryPdf: pkg.itineraryPdf
      ? `/itinerary/${encodeURIComponent(slug)}`
      : undefined,
    documents: undefined,
    terms: parseStringList(pkg.notes),
    registrationRequirements: parseStringList(pkg.registrationRequirements),
    termsConditions: parseStringList(pkg.termsConditions),
    registrationSteps: parseStringList(pkg.registrationSteps),
    backendType: toNonEmptyString(pkg.type),
  };
};

const getPackageDisplayRank = (pkg: MarketingPackage) => {
  const status = String(pkg.bookingStatus || "").toUpperCase();

  if (status === "COMING_SOON") return 0;
  if (
    pkg.isBookable !== false &&
    status !== "CLOSED" &&
    status !== "SOLD_OUT"
  ) {
    return 1;
  }
  if (status === "CLOSED" || status === "SOLD_OUT") return 2;
  return 3;
};

const getDepartureTime = (pkg: MarketingPackage) => {
  const time = new Date(pkg.departureDate || "").getTime();
  return Number.isFinite(time) ? time : Number.MAX_SAFE_INTEGER;
};

const getFreshnessTime = (pkg: MarketingPackage) => {
  const createdTime = new Date(pkg.createdAt || "").getTime();
  if (Number.isFinite(createdTime)) return createdTime;

  const updatedTime = new Date(pkg.updatedAt || "").getTime();
  return Number.isFinite(updatedTime) ? updatedTime : 0;
};

const sortPackagesForDisplay = (packages: MarketingPackage[]) =>
  [...packages].sort((left, right) => {
    // 1. Pinned packages always appear at the very top
    const leftPinned = Boolean(left.isPinned);
    const rightPinned = Boolean(right.isPinned);
    if (leftPinned !== rightPinned) {
      return leftPinned ? -1 : 1;
    }

    // 2. If both are pinned, order by pinnedOrder (ascending: 1, 2, 3...) then freshness
    if (leftPinned && rightPinned) {
      const leftOrder =
        Number.isFinite(Number(left.pinnedOrder)) && Number(left.pinnedOrder) > 0
          ? Number(left.pinnedOrder)
          : 999999;
      const rightOrder =
        Number.isFinite(Number(right.pinnedOrder)) && Number(right.pinnedOrder) > 0
          ? Number(right.pinnedOrder)
          : 999999;
      if (leftOrder !== rightOrder) return leftOrder - rightOrder;

      return getFreshnessTime(right) - getFreshnessTime(left);
    }

    // 3. Regular display ranking
    const rankDiff = getPackageDisplayRank(left) - getPackageDisplayRank(right);
    if (rankDiff !== 0) return rankDiff;

    const leftRank = getPackageDisplayRank(left);
    const rightRank = getPackageDisplayRank(right);

    if (leftRank === 0 && rightRank === 0) {
      const freshnessDiff = getFreshnessTime(right) - getFreshnessTime(left);
      if (freshnessDiff !== 0) return freshnessDiff;
    }

    const departureDiff = getDepartureTime(left) - getDepartureTime(right);
    if (departureDiff !== 0) return departureDiff;

    return getFreshnessTime(right) - getFreshnessTime(left);
  });

const fetchApi = async <T>(path: string) => {
  try {
    const response = await fetch(resolveApiUrl(path), {
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
    });

    if (!response.ok) {
      return null;
    }

    const payload = (await response.json()) as ApiEnvelope<T>;
    return payload.data;
  } catch {
    return null;
  }
};

const getBackendMarketingPackages = async (): Promise<BackendPackage[]> => {
  const firstPage = await fetchApi<PublicPackagesPayload>(
    "/public/packages?page=1&limit=100",
  );

  if (!firstPage) {
    return [];
  }

  const collectedPackages = [...(firstPage.packages || [])];
  const totalPages = Math.max(1, toNumber(firstPage.pagination?.totalPages, 1));

  for (let page = 2; page <= totalPages; page += 1) {
    const nextPage = await fetchApi<PublicPackagesPayload>(
      `/public/packages?page=${page}&limit=100`,
    );

    if (nextPage?.packages?.length) {
      collectedPackages.push(...nextPage.packages);
    }
  }

  const uniquePackages = Array.from(
    new Map(collectedPackages.map((pkg) => [pkg.id, pkg])).values(),
  );

  return uniquePackages;
};

export const getMarketingPackages = async (): Promise<MarketingPackage[]> =>
  sortPackagesForDisplay(
    (await getBackendMarketingPackages())
      .filter((pkg) => pkg.isPublished !== false)
      .map((pkg) => mapPackage(pkg)),
  );

export const getPublicPackageScheduleLists = async (): Promise<PublicPackageScheduleList[]> => {
  const payload = await fetchApi<{ lists: PublicPackageScheduleList[] }>(
    "/public/package-schedule-lists",
  );
  return payload?.lists || [];
};

export const getMarketingPackageSlugs = async (): Promise<string[]> => {
  const packages = await getMarketingPackages();
  return packages.map((pkg) => pkg.slug);
};

export const getFeaturedMarketingPackages = async (limit = 3) => {
  const packages = await getMarketingPackages();
  return packages.slice(0, limit).map((pkg) => ({ ...pkg, featured: true }));
};

export const getMarketingPackageById = async (id: number | string) => {
  const parsedId = Number.parseInt(String(id), 10);
  if (!Number.isFinite(parsedId) || parsedId <= 0) {
    return null;
  }

  const pkg = await fetchApi<BackendPackage>(`/public/packages/${parsedId}`);
  return pkg ? mapPackage(pkg) : null;
};

export const getMarketingPackageBySlug = async (slug: string) => {
  const normalizedSlug = slugifyPackageName(slug);
  if (!normalizedSlug) {
    return null;
  }

  const packages = await getMarketingPackages();
  return packages.find((pkg) => pkg.slug === normalizedSlug) || null;
};

export const getMarketingPackageItinerarySourceBySlug = async (
  slug: string,
) => {
  const normalizedSlug = slugifyPackageName(slug);
  if (!normalizedSlug) {
    return undefined;
  }

  const packages = await getBackendMarketingPackages();
  const pkg = packages
    .filter((item) => item.isPublished !== false)
    .find((item) => {
      const name = toNonEmptyString(item.name, "Paket Umroh");
      return slugifyPackageName(name || `paket-${item.id}`) === normalizedSlug;
    });

  return resolveAssetUrl(pkg?.itineraryPdf);
};

export const getPublicAgentSlugs = async () => {
  const payload = await fetchApi<{ slugs?: string[] }>("/public/agents/slugs");

  return Array.isArray(payload?.slugs)
    ? payload.slugs.filter((slug): slug is string => Boolean(slug))
    : [];
};

export const getPublicAgentLanding = async (slug: string) => {
  const normalizedSlug = toNonEmptyString(slug);
  if (!normalizedSlug) {
    return null;
  }

  const landing = await fetchApi<BackendAgentLanding>(
    `/public/agents/${encodeURIComponent(normalizedSlug)}`,
  );

  if (!landing) {
    return null;
  }

  return {
    slug: landing.slug,
    agent: {
      id: landing.agent.id,
      fullName: landing.agent.fullName,
      nickname: landing.agent.nickname,
      city: landing.agent.city,
      province: landing.agent.province,
      profilePhoto: resolveAssetUrl(landing.agent.profilePhoto),
      landingLogo: resolveAssetUrl(landing.agent.landingLogo),
      landingPrimaryColor: landing.agent.landingPrimaryColor,
      landingAccentColor: landing.agent.landingAccentColor,
      currentStar: toNumber(landing.agent.currentStar, 0),
      totalClosing: toNumber(landing.agent.totalClosing, 0),
      totalJamaah: toNumber(landing.agent.totalJamaah, 0),
      currentLevel: landing.agent.currentLevel || null,
    },
    cta: {
      whatsapp: landing.cta?.whatsapp || null,
      email: landing.cta?.email || null,
    },
    socials: {
      instagram: landing.socials?.instagram || null,
      facebook: landing.socials?.facebook || null,
      tiktok: landing.socials?.tiktok || null,
      youtube: landing.socials?.youtube || null,
    },
  } satisfies PublicAgentLanding;
};

export interface CompanyProfile {
  id: number;
  companyName: string;
  tagline?: string | null;
  logo?: string | null;
  address?: string | null;
  city?: string | null;
  province?: string | null;
  postalCode?: string | null;
  phone?: string | null;
  whatsapp?: string | null;
  email?: string | null;
  website?: string | null;
  instagram?: string | null;
  facebook?: string | null;
  youtube?: string | null;
  tiktok?: string | null;
  npwp?: string | null;
  ppiu?: string | null;
  iata?: string | null;
  description?: string | null;
  vision?: string | null;
  mission?: string | null;
  philosophy?: StructuredContentItem[];
  targetMarket?: StructuredContentItem[];
}

export interface StructuredContentItem {
  title: string;
  description: string;
}

export interface PublicFaq {
  id: number;
  category?: string | null;
  question: string;
  answer: string;
  sortOrder?: number | null;
}

export interface PublicGalleryImage {
  id: number;
  title?: string | null;
  description?: string | null;
  imageUrl: string;
  category?: string | null;
  sortOrder?: number | null;
}
export interface PublicPromotionalPopup {
  id: number;
  title?: string | null;
  imageUrl: string;
  altText?: string | null;
  targetUrl?: string | null;
  delaySeconds?: number | null;
  updatedAt?: string | null;
}

export interface PublicHeroSlidePackage {
  id: number;
  name: string;
  departureDate?: string | null;
  returnDate?: string | null;
  duration?: number | null;
  airline?: string | null;
  price?: string | number | null;
  discountPrice?: string | number | null;
  priceQuad?: string | number | null;
  remainingSeats?: number | null;
  image?: string | null;
}

export interface PublicHeroSlide {
  id: number;
  title?: string | null;
  imageUrl: string;
  altText?: string | null;
  sortOrder?: number | null;
  kind?: "PROMO" | "BANNER" | string | null;
  packageId?: number | null;
  tag?: string | null;
  headline?: string | null;
  note?: string | null;
  priceLabel?: string | null;
  oldPriceLabel?: string | null;
  ctaLabel?: string | null;
  ctaUrl?: string | null;
  background?: "HARAM" | "CLOCK" | "FLYER" | string | null;
  package?: PublicHeroSlidePackage | null;
}

const normalizeStructuredContent = (
  value: unknown,
): StructuredContentItem[] => {
  if (!Array.isArray(value)) return [];

  return value
    .map((item) => ({
      title: toNonEmptyString((item as { title?: unknown })?.title),
      description: toNonEmptyString(
        (item as { description?: unknown })?.description,
      ),
    }))
    .filter((item) => item.title || item.description);
};

export const getCompanyProfile = async (): Promise<CompanyProfile | null> => {
  const profile = await fetchApi<CompanyProfile>("/master/company");
  if (!profile) return null;
  return {
    ...profile,
    logo: resolveAssetUrl(profile.logo),
    philosophy: normalizeStructuredContent(profile.philosophy),
    targetMarket: normalizeStructuredContent(profile.targetMarket),
  };
};

export const getPublicCompanyProfile =
  async (): Promise<CompanyProfile | null> => {
    const profile = await fetchApi<CompanyProfile>("/public/company-profile");
    if (!profile) return null;
    return {
      ...profile,
      logo: resolveAssetUrl(profile.logo),
      philosophy: normalizeStructuredContent(profile.philosophy),
      targetMarket: normalizeStructuredContent(profile.targetMarket),
    };
  };

export const getPublicFaqs = async (): Promise<PublicFaq[]> => {
  const payload = await fetchApi<{ faqs?: PublicFaq[] }>("/public/faqs");

  return Array.isArray(payload?.faqs)
    ? payload.faqs.filter((faq) => faq.question && faq.answer)
    : [];
};

export const getPublicGallery = async (): Promise<PublicGalleryImage[]> => {
  const payload = await fetchApi<{
    gallery?: (Omit<PublicGalleryImage, "imageUrl"> & {
      imageUrl?: string | null;
    })[];
  }>("/public/gallery");

  if (!Array.isArray(payload?.gallery)) {
    return [];
  }

  return payload.gallery
    .map((item) => ({
      ...item,
      imageUrl: resolveAssetUrl(item.imageUrl) || "",
    }))
    .filter((item): item is PublicGalleryImage => Boolean(item.imageUrl));
};

export const getPublicPromotionalPopup =
  async (): Promise<PublicPromotionalPopup | null> => {
    const payload = await fetchApi<{ popup?: PublicPromotionalPopup | null }>(
      "/public/promotional-popup",
    );
    if (!payload?.popup?.imageUrl) return null;
    return {
      ...payload.popup,
      imageUrl: resolveAssetUrl(payload.popup.imageUrl) || "",
    };
  };

export const getPublicHeroSlides = async (): Promise<PublicHeroSlide[]> => {
  const payload = await fetchApi<{
    slides?: (Omit<PublicHeroSlide, "imageUrl"> & {
      imageUrl?: string | null;
    })[];
  }>("/public/hero-slides");

  if (!Array.isArray(payload?.slides)) return [];

  return payload.slides
    .map(
      (slide): PublicHeroSlide => ({
        ...slide,
        imageUrl: resolveAssetUrl(slide.imageUrl) || "",
        package: slide.package
          ? { ...slide.package, image: resolveAssetUrl(slide.package.image) || null }
          : null,
      }),
    )
    .filter((slide) => Boolean(slide.imageUrl) || Boolean(slide.package));
};

export interface PublicArticle {
  id: number;
  title: string;
  slug: string;
  excerpt?: string | null;
  content: string;
  coverImage?: string | null;
  category?: string | null;
  tags?: string[];
  status?: string | null;
  relatedType?: string | null;
  relatedId?: number | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  publishedAt?: string | null;
  createdAt?: string | null;
}

export interface PublicHotelDetail {
  hotel: BackendHotel & {
    id: number;
    city?: string | null;
    address?: string | null;
    isActive?: boolean | null;
  };
  articles: PublicArticle[];
  packages: BackendPackage[];
}

export interface PublicAirlineDetail {
  airline: BackendAirline & {
    id: number;
    code?: string | null;
    country?: string | null;
    isActive?: boolean | null;
  };
  articles: PublicArticle[];
  packages: BackendPackage[];
}

const mapPublicArticle = (article: PublicArticle): PublicArticle => ({
  ...article,
  coverImage: resolveAssetUrl(article.coverImage) || null,
  tags: Array.isArray(article.tags) ? article.tags : [],
});

export const getPublicArticles = async (
  params = "",
): Promise<PublicArticle[]> => {
  const payload = await getPublicArticlesPage(params);
  return payload.articles;
};

export type PublicArticlePage = {
  articles: PublicArticle[];
  pagination: BackendPagination;
};

export const getPublicArticlesPage = async (
  params = "",
): Promise<PublicArticlePage> => {
  const query = params ? `?${params.replace(/^\?/, "")}` : "";
  const payload = await fetchApi<{
    articles?: PublicArticle[];
    pagination?: BackendPagination;
  }>(
    `/public/articles${query}`,
  );
  const mappedArticles = Array.isArray(payload?.articles)
    ? payload.articles.map(mapPublicArticle)
    : [];
  return {
    articles: mappedArticles,
    pagination: payload?.pagination || {
      total: mappedArticles.length,
      page: 1,
      limit: mappedArticles.length || 20,
      totalPages: 1,
    },
  };
};

export const getAllPublicArticles = async (): Promise<PublicArticle[]> => {
  const firstPage = await getPublicArticlesPage("page=1&limit=100");
  const totalPages = Math.max(firstPage.pagination.totalPages || 1, 1);
  if (totalPages === 1) return firstPage.articles;

  const remainingPages = await Promise.all(
    Array.from({ length: totalPages - 1 }, (_, index) =>
      getPublicArticlesPage(`page=${index + 2}&limit=100`),
    ),
  );
  return [
    ...firstPage.articles,
    ...remainingPages.flatMap((result) => result.articles),
  ];
};

export const getPublicArticleBySlug = async (slug: string) => {
  const payload = await fetchApi<{ article?: PublicArticle }>(
    `/public/articles/${encodeURIComponent(slug)}`,
  );
  return payload?.article ? mapPublicArticle(payload.article) : null;
};

export const getPublicHotelDetail = async (id: number | string) => {
  const payload = await fetchApi<PublicHotelDetail>(`/public/hotels/${id}`);
  if (!payload?.hotel) return null;
  return {
    ...payload,
    hotel: {
      ...payload.hotel,
      imageUrl: resolveAssetUrl(payload.hotel.imageUrl) || null,
      images: (payload.hotel.images || []).map((image) => ({
        ...image,
        imageUrl: resolveAssetUrl(image.imageUrl) || image.imageUrl,
      })),
    },
    articles: Array.isArray(payload.articles)
      ? payload.articles.map(mapPublicArticle)
      : [],
    packages: Array.isArray(payload.packages) ? payload.packages : [],
  };
};

export const getPublicAirlineDetail = async (id: number | string) => {
  const payload = await fetchApi<PublicAirlineDetail>(`/public/airlines/${id}`);
  if (!payload?.airline) return null;
  return {
    ...payload,
    airline: {
      ...payload.airline,
      logo: resolveAssetUrl(payload.airline.logo) || null,
      images: (payload.airline.images || []).map((image) => ({
        ...image,
        imageUrl: resolveAssetUrl(image.imageUrl) || image.imageUrl,
      })),
    },
    articles: Array.isArray(payload.articles)
      ? payload.articles.map(mapPublicArticle)
      : [],
    packages: Array.isArray(payload.packages) ? payload.packages : [],
  };
};

export const entitySlug = (name: string, id?: number | null) =>
  `${slugifyPackageName(name)}-${id || ""}`.replace(/-+$/, "");

export const parseEntityIdFromSlug = (slug: string) => {
  const match = String(slug || "").match(/-(\d+)$/);
  return match ? Number.parseInt(match[1], 10) : null;
};

export interface PublicBank {
  id: number;
  bankName: string;
  accountNumber: string;
  accountName: string;
}

export const getActiveBanks = async (): Promise<PublicBank[]> => {
  const banks = await fetchApi<PublicBank[]>("/master/banks/active");
  return Array.isArray(banks) ? banks : [];
};

/** Mengubah paket mentah dari endpoint hotel/maskapai ke bentuk kartu paket. */
export const toMarketingPackage = (pkg: BackendPackage): MarketingPackage => mapPackage(pkg);
