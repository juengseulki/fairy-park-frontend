const API_BASE_URL = "http://localhost:5000/api/parkings";

const parseNumber = (value) => {
  const num = Number(value);
  return Number.isNaN(num) ? null : num;
};

const toRadians = (degree) => (degree * Math.PI) / 180;

const getDistance = (lat1, lng1, lat2, lng2) => {
  const R = 6371e3;

  const φ1 = toRadians(lat1);
  const φ2 = toRadians(lat2);
  const Δφ = toRadians(lat2 - lat1);
  const Δλ = toRadians(lng2 - lng1);

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
};

const normalizeParking = (parking, index = 0) => {
  const latitude = parseNumber(parking.latitude ?? parking.lat);
  const longitude = parseNumber(parking.longitude ?? parking.lng);

  const rawId = parking.id || parking.prkplceNo || parking.name || "parking";

  return {
    ...parking,
    id: `${rawId}-${latitude}-${longitude}-${index}`,
    originalId: String(rawId),

    latitude,
    longitude,
    lat: latitude,
    lng: longitude,

    name: parking.name || "이름 없음",
    address:
      parking.address ||
      parking.roadAddress ||
      parking.jibunAddress ||
      "주소 정보 없음",
    roadAddress: parking.roadAddress || "",
    jibunAddress: parking.jibunAddress || "",

    imageUrl: parking.imageUrl || "/src/shared/image/parking-default.png",

    type: parking.type || "주차장",
    parkingType: parking.parkingType || "",
    totalSpaces: parseNumber(parking.totalSpaces),

    weekdayStart: parking.weekdayStart || "",
    weekdayEnd: parking.weekdayEnd || "",
    saturdayStart: parking.saturdayStart || "",
    saturdayEnd: parking.saturdayEnd || "",
    holidayStart: parking.holidayStart || "",
    holidayEnd: parking.holidayEnd || "",

    feeInfo: parking.feeInfo || "",
    basicTime: parking.basicTime || "",
    basicCharge: parseNumber(parking.basicCharge),
    addUnitTime: parking.addUnitTime || "",
    addCharge: parseNumber(parking.addCharge),
    dayCmmtkt: parking.dayCmmtkt || "",
    monthCmmtkt: parking.monthCmmtkt || "",

    phoneNumber: parking.phoneNumber || parking.phone || "",
    institutionName: parking.institutionName || "",
  };
};

export async function fetchParkings(keyword = "") {
  const params = new URLSearchParams();

  if (keyword.trim()) {
    params.set("keyword", keyword.trim());
  }

  const queryString = params.toString();
  const url = queryString ? `${API_BASE_URL}?${queryString}` : API_BASE_URL;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("주차장 데이터를 불러오지 못했습니다.");
  }

  const result = await response.json();

  return {
    ...result,
    data: (result.data || []).map((parking, index) =>
      normalizeParking(parking, index),
    ),
  };
}

export async function fetchParkingById(id) {
  if (!id) {
    throw new Error("주차장 id가 필요합니다.");
  }

  // 프론트용 유니크 id면 앞의 originalId만 추출
  const originalId = String(id).split("-").slice(0, 2).join("-");

  const response = await fetch(
    `${API_BASE_URL}/${encodeURIComponent(originalId)}`,
  );

  if (!response.ok) {
    throw new Error("주차장 상세 정보를 불러오지 못했습니다.");
  }

  const result = await response.json();

  return normalizeParking(result, 0);
}

export async function fetchRecommendedParkings(lat, lng) {
  const parsedLat = Number(lat);
  const parsedLng = Number(lng);

  if (Number.isNaN(parsedLat) || Number.isNaN(parsedLng)) {
    return {
      totalCount: 0,
      data: [],
    };
  }

  const result = await fetchParkings("");

  const recommended = (result.data || [])
    .map((parking) => ({
      ...parking,
      distance: getDistance(parsedLat, parsedLng, parking.lat, parking.lng),
    }))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 6);

  return {
    totalCount: recommended.length,
    data: recommended,
  };
}
