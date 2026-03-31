import { Link } from "react-router-dom";

// 기본 이미지 경로
const DEFAULT_PARKING_IMAGE = "/src/shared/image/parking-default.png";

// 운영시간 포맷 함수
function formatOperatingHours(start, end) {
  // 시작/종료 시간이 둘 다 없으면 정보 없음 반환
  if (!start || !end) return "정보 없음";

  // 예: 0900 -> 09:00 형태로 바꾸는 함수
  const formatTime = (time) => {
    if (time.length !== 4) return time;
    return `${time.slice(0, 2)}:${time.slice(2)}`;
  };

  return `${formatTime(start)} ~ ${formatTime(end)}`;
}

// 주차 구획 수 포맷 함수
function formatCapacity(capacity) {
  // 값이 없으면 정보 없음 반환
  if (capacity == null || capacity === "") return "정보 없음";
  return `${capacity}면`;
}

// 기본 요금 포맷 함수
function formatBasicFee(parking) {
  // basicCharge가 있으면 우선 사용
  if (parking.basicCharge) {
    return `${Number(parking.basicCharge).toLocaleString()}원`;
  }

  // basicFee가 있으면 사용
  if (parking.basicFee) {
    return `${Number(parking.basicFee).toLocaleString()}원`;
  }

  return "정보 없음";
}

// 주차장 카드 컴포넌트
function ParkingCard({ parking }) {
  // parking 데이터가 없으면 아무것도 렌더링하지 않음
  if (!parking) return null;

  return (
    <article className="group overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm ring-1 ring-black/5 transition-all duration-200 hover:-translate-y-1 hover:border-pink-200 hover:shadow-md">
      {/* 카드 상단 이미지 영역 */}
      <div className="relative overflow-hidden">
        <img
          // 이미지가 있으면 사용, 없으면 기본 이미지 사용
          src={parking.imageUrl || parking.image || DEFAULT_PARKING_IMAGE}
          alt={parking.name || "주차장 이미지"}
          // 이미지 로드 실패 시 기본 이미지로 대체
          onError={(e) => {
            e.currentTarget.src = DEFAULT_PARKING_IMAGE;
          }}
          className="h-36 w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
        />

        {/* 주차장 타입 표시 */}
        <div className="absolute left-4 top-4 flex items-center gap-2">
          <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-pink-500 backdrop-blur">
            {parking.type || "주차장"}
          </span>
        </div>
      </div>

      {/* 카드 본문 */}
      <div className="p-5">
        {/* 이름 / 주소 */}
        <div className="mb-3">
          <h3 className="line-clamp-1 text-lg font-bold text-gray-900">
            {parking.name || "이름 없음"}
          </h3>
          <p className="mt-2 line-clamp-2 text-sm leading-6 text-gray-500">
            {parking.address || "주소 정보 없음"}
          </p>
        </div>

        {/* 정보 요약 영역 */}
        <div className="space-y-2 rounded-2xl bg-gray-50 p-4">
          <div className="flex items-start justify-between gap-3 text-sm">
            <span className="font-medium text-gray-500">운영시간</span>
            <span className="text-right font-semibold text-gray-800">
              {formatOperatingHours(
                parking.weekdayStart || parking.operatingStart,
                parking.weekdayEnd || parking.operatingEnd,
              )}
            </span>
          </div>

          <div className="flex items-start justify-between gap-3 text-sm">
            <span className="font-medium text-gray-500">주차 구획 수</span>
            <span className="text-right font-semibold text-gray-800">
              {formatCapacity(parking.totalSpaces ?? parking.capacity)}
            </span>
          </div>

          <div className="flex items-start justify-between gap-3 text-sm">
            <span className="font-medium text-gray-500">기본 요금</span>
            <span className="text-right font-semibold text-pink-500">
              {formatBasicFee(parking)}
            </span>
          </div>
        </div>

        {/* 하단 액션 영역 */}
        <div className="mt-5 flex items-center justify-between gap-3">
          <span className="text-xs font-medium text-gray-400">
            자세한 정보 보기
          </span>

          {/* 상세 페이지 이동 링크 */}
          <Link
            to={`/parkings/${parking.id}`}
            className="inline-flex h-10 items-center justify-center rounded-2xl bg-gray-900 px-4 text-sm font-semibold text-white transition-all duration-200 hover:bg-gray-700"
          >
            상세 보기
          </Link>
        </div>
      </div>
    </article>
  );
}

export default ParkingCard;
