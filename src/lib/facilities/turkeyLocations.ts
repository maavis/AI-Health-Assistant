import type { GeoCoordinates } from "@/types/facilities";

export interface TurkeyDistrict {
  readonly id: string;
  readonly name: string;
  readonly coords: GeoCoordinates;
}

export interface TurkeyProvince {
  readonly code: string;
  readonly name: string;
  readonly districts: readonly TurkeyDistrict[];
}

/**
 * Reference coordinates for manual province/district fallback when the user
 * declines or cannot use browser Geolocation API.
 * Used strictly as search center coordinates for live OpenStreetMap queries.
 */
export const TURKEY_PROVINCES: readonly TurkeyProvince[] = [
  {
    code: "34",
    name: "İstanbul",
    districts: [
      { id: "ist-kadikoy", name: "Kadıköy", coords: { lat: 40.9909, lng: 29.0293 } },
      { id: "ist-besiktas", name: "Beşiktaş", coords: { lat: 41.0422, lng: 29.0067 } },
      { id: "ist-fatih", name: "Fatih", coords: { lat: 41.0186, lng: 28.9497 } },
      { id: "ist-sisli", name: "Şişli", coords: { lat: 41.0602, lng: 28.9877 } },
      { id: "ist-uskudar", name: "Üsküdar", coords: { lat: 41.0234, lng: 29.0151 } },
      { id: "ist-bakirkoy", name: "Bakırköy", coords: { lat: 40.9808, lng: 28.8772 } },
      { id: "ist-pendik", name: "Pendik", coords: { lat: 40.8781, lng: 29.2333 } },
      { id: "ist-umraniye", name: "Ümraniye", coords: { lat: 41.0167, lng: 29.1167 } },
    ],
  },
  {
    code: "06",
    name: "Ankara",
    districts: [
      { id: "ank-cankaya", name: "Çankaya", coords: { lat: 39.9086, lng: 32.8626 } },
      { id: "ank-kecioren", name: "Keçiören", coords: { lat: 39.9922, lng: 32.8655 } },
      { id: "ank-yenimahalle", name: "Yenimahalle", coords: { lat: 39.9667, lng: 32.8167 } },
      { id: "ank-altindag", name: "Altındağ", coords: { lat: 39.9439, lng: 32.8622 } },
      { id: "ank-etimesgut", name: "Etimesgut", coords: { lat: 39.9467, lng: 32.6694 } },
    ],
  },
  {
    code: "35",
    name: "İzmir",
    districts: [
      { id: "izm-konak", name: "Konak", coords: { lat: 38.4192, lng: 27.1287 } },
      { id: "izm-bornova", name: "Bornova", coords: { lat: 38.4622, lng: 27.2164 } },
      { id: "izm-karsiyaka", name: "Karşıyaka", coords: { lat: 38.4561, lng: 27.1119 } },
      { id: "izm-buca", name: "Buca", coords: { lat: 38.3881, lng: 27.1753 } },
    ],
  },
  {
    code: "16",
    name: "Bursa",
    districts: [
      { id: "bur-osmangazi", name: "Osmangazi", coords: { lat: 40.1956, lng: 29.0601 } },
      { id: "bur-nilufer", name: "Nilüfer", coords: { lat: 40.2144, lng: 28.9833 } },
      { id: "bur-yildirim", name: "Yıldırım", coords: { lat: 40.1885, lng: 29.0933 } },
    ],
  },
  {
    code: "07",
    name: "Antalya",
    districts: [
      { id: "ant-muratpasa", name: "Muratpaşa", coords: { lat: 36.8841, lng: 30.7056 } },
      { id: "ant-konyaalti", name: "Konyaaltı", coords: { lat: 36.8686, lng: 30.6378 } },
      { id: "ant-kepez", name: "Kepez", coords: { lat: 36.9358, lng: 30.7278 } },
    ],
  },
  {
    code: "01",
    name: "Adana",
    districts: [
      { id: "ada-seyhan", name: "Seyhan", coords: { lat: 36.9914, lng: 35.3308 } },
      { id: "ada-cukurova", name: "Çukurova", coords: { lat: 37.0439, lng: 35.2911 } },
    ],
  },
  {
    code: "42",
    name: "Konya",
    districts: [
      { id: "kon-selcuklu", name: "Selçuklu", coords: { lat: 37.9211, lng: 32.4958 } },
      { id: "kon-meram", name: "Meram", coords: { lat: 37.8569, lng: 32.4633 } },
    ],
  },
  {
    code: "27",
    name: "Gaziantep",
    districts: [
      { id: "gaz-sahinbey", name: "Şahinbey", coords: { lat: 37.0594, lng: 37.3825 } },
      { id: "gaz-sehitkamil", name: "Şehitkamil", coords: { lat: 37.0811, lng: 37.3728 } },
    ],
  },
  {
    code: "38",
    name: "Kayseri",
    districts: [
      { id: "kay-melikgazi", name: "Melikgazi", coords: { lat: 38.7312, lng: 35.4787 } },
      { id: "kay-kocasinan", name: "Kocasinan", coords: { lat: 38.7422, lng: 35.465 } },
    ],
  },
  {
    code: "26",
    name: "Eskişehir",
    districts: [
      { id: "esk-odunpazari", name: "Odunpazarı", coords: { lat: 39.7667, lng: 30.5256 } },
      { id: "esk-tepebasi", name: "Tepebaşı", coords: { lat: 39.7843, lng: 30.5067 } },
    ],
  },
  {
    code: "41",
    name: "Kocaeli",
    districts: [
      { id: "koc-izmit", name: "İzmit", coords: { lat: 40.7654, lng: 29.9408 } },
      { id: "koc-gebze", name: "Gebze", coords: { lat: 40.8028, lng: 29.4307 } },
    ],
  },
  {
    code: "33",
    name: "Mersin",
    districts: [
      { id: "mer-yenisehir", name: "Yenişehir", coords: { lat: 36.7953, lng: 34.5889 } },
      { id: "mer-mezitli", name: "Mezitli", coords: { lat: 36.7586, lng: 34.5397 } },
    ],
  },
  {
    code: "55",
    name: "Samsun",
    districts: [
      { id: "sam-ilkadim", name: "İlkadım", coords: { lat: 41.2867, lng: 36.33 } },
      { id: "sam-atakum", name: "Atakum", coords: { lat: 41.3292, lng: 36.2719 } },
    ],
  },
  {
    code: "61",
    name: "Trabzon",
    districts: [
      { id: "tra-ortahisar", name: "Ortahisar", coords: { lat: 41.0015, lng: 39.7178 } },
      { id: "tra-akcaabat", name: "Akçaabat", coords: { lat: 41.0225, lng: 39.5706 } },
    ],
  },
  {
    code: "21",
    name: "Diyarbakır",
    districts: [
      { id: "diy-kayapinar", name: "Kayapınar", coords: { lat: 37.9344, lng: 40.1844 } },
      { id: "diy-yenisehir", name: "Yenişehir", coords: { lat: 37.9144, lng: 40.2306 } },
    ],
  },
  {
    code: "25",
    name: "Erzurum",
    districts: [
      { id: "erz-yakutiye", name: "Yakutiye", coords: { lat: 39.9043, lng: 41.2679 } },
      { id: "erz-palandoken", name: "Palandöken", coords: { lat: 39.8833, lng: 41.275 } },
    ],
  },
  {
    code: "20",
    name: "Denizli",
    districts: [
      { id: "den-pamukkale", name: "Pamukkale", coords: { lat: 37.7765, lng: 29.0864 } },
      { id: "den-merkezefendi", name: "Merkezefendi", coords: { lat: 37.783, lng: 29.06 } },
    ],
  },
  {
    code: "48",
    name: "Muğla",
    districts: [
      { id: "mug-mentese", name: "Menteşe", coords: { lat: 37.2153, lng: 28.3636 } },
      { id: "mug-bodrum", name: "Bodrum", coords: { lat: 37.0344, lng: 27.4305 } },
    ],
  },
];

export function findDistrictById(
  provinceCode: string,
  districtId: string,
): { readonly province: TurkeyProvince; readonly district: TurkeyDistrict } | null {
  const province = TURKEY_PROVINCES.find((p) => p.code === provinceCode);
  if (!province) {
    return null;
  }
  const district = province.districts.find((d) => d.id === districtId);
  if (!district) {
    return null;
  }
  return { province, district };
}
