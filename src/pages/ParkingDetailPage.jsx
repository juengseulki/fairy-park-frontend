import { Link, useParams } from "react-router-dom";
import { useParkingDetailQuery } from "../features/parking/hooks/useParkingDetailQuery";
import ParkingActionPanel from "../features/parking/components/ParkingActionPanel";
import ParkingLocationPanel from "../features/parking/components/ParkingLocationPanel";
import ParkingInfoSection from "../features/parking/components/ParkingInfoSection";

// 기본 이미지
const DEFAULT_PARKING_IMAGE = "/src/shared/image/parking-default.png";

function getFeeTypeStyle(parking) {
  const feeInfo = String(parking?.feeInfo || "").trim();

  if (feeInfo.includes("무료")) {
    return {
      label: "무료",
      className: "bg-green-50 text-green-600",
    };
  }

  if (feeInfo.includes("유료")) {
    return {
      label: "유료",
      className: "bg-pink-50 text-pink-500",
    };
  }

  if (parking?.basicCharge || parking?.basicFee) {
    return {
      label: "유료",
      className: "bg-pink-50 text-pink-500",
    };
  }

  return {
    label: feeInfo || "정보 확인 필요",
    className: "bg-gray-100 text-gray-600",
  };
}

function formatOperatingHours(start, end) {
  if (!start || !end) return "정보 없음";

  const formatTime = (time) => {
    if (!time || time.length !== 4) return time;
    return `${time.slice(0, 2)}:${time.slice(2)}`;
  };

  return `${formatTime(start)} ~ ${formatTime(end)}`;
}

function formatCapacity(value) {
  if (value == null || value === "") return "정보 없음";
  return `${value}면`;
}

function ParkingDetailPage() {
  const { id } = useParams();

  const {
    data: parking,
    isLoading,
    isError,
    error,
  } = useParkingDetailQuery(id);

  if (isLoading) {
    return (
      <main className="min-h-[calc(100vh-73px)] bg-gradient-to-b from-rose-50 via-white to-pink-100/60">
        <section className="mx-auto max-w-6xl px-5 py-20">
          <div className="rounded-3xl bg-white px-6 py-16 text-center shadow-sm ring-1 ring-black/5">
            <p className="text-lg font-semibold text-gray-700">
              주차장 정보를 불러오는 중입니다...
            </p>
          </div>
        </section>
      </main>
    );
  }

  if (isError || !parking) {
    return (
      <main className="min-h-[calc(100vh-73px)] bg-gradient-to-b from-rose-50 via-white to-pink-100/60">
        <section className="mx-auto max-w-6xl px-5 py-20">
          <div className="rounded-3xl bg-white px-6 py-16 text-center shadow-sm ring-1 ring-black/5">
            <p className="text-lg font-semibold text-gray-700">
              {error?.message || "주차장 정보를 찾을 수 없습니다."}
            </p>

            <Link
              to="/search"
              className="mt-6 inline-flex rounded-2xl bg-gray-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-gray-700"
            >
              검색으로 돌아가기
            </Link>
          </div>
        </section>
      </main>
    );
  }

  const feeType = getFeeTypeStyle(parking);

  return (
    <main className="min-h-[calc(100vh-73px)] bg-gradient-to-b from-rose-50 via-white to-pink-100/60">
      <section className="mx-auto max-w-6xl px-5 py-10 sm:py-12">
        <div className="mb-6 rounded-[28px] bg-white px-6 py-8 shadow-sm ring-1 ring-black/5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="mb-2 text-xs font-semibold tracking-wider text-pink-400">
                DETAIL
              </p>
              <h1 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
                주차장 상세 정보
              </h1>
              <p className="mt-3 text-sm leading-6 text-gray-500">
                운영시간, 요금, 위치 등 필요한 정보를 한눈에 확인해보세요.
              </p>
            </div>

            <Link
              to="/search"
              className="rounded-2xl bg-gray-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-gray-700"
            >
              ← 검색으로
            </Link>
          </div>
        </div>

        <div className="overflow-hidden rounded-[32px] bg-white shadow-sm ring-1 ring-black/5">
          <img
            src={parking.imageUrl || parking.image || DEFAULT_PARKING_IMAGE}
            alt={parking.name || "주차장 이미지"}
            onError={(e) => {
              e.currentTarget.src = DEFAULT_PARKING_IMAGE;
            }}
            className="h-72 w-full object-cover sm:h-[380px]"
          />

          <div className="p-6 sm:p-8">
            <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
              <div className="flex-1">
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-pink-50 px-3 py-1 text-xs font-semibold text-pink-500">
                    {parking.type || "주차장"}
                  </span>

                  {parking.parkingType && (
                    <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
                      {parking.parkingType}
                    </span>
                  )}
                </div>

                <h2 className="text-3xl font-extrabold text-gray-900">
                  {parking.name || "이름 없음"}
                </h2>

                <p className="mt-3 text-sm leading-6 text-gray-500">
                  {parking.address || "주소 정보 없음"}
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-3 lg:w-[420px] lg:grid-cols-1">
                <div className="rounded-2xl bg-white p-4 ring-1 ring-gray-100">
                  <p className="text-xs font-semibold text-gray-400">
                    요금 구분
                  </p>
                  <div className="mt-2">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-sm font-bold ${feeType.className}`}
                    >
                      {feeType.label}
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl bg-violet-50 p-4">
                  <p className="text-xs font-semibold text-violet-400">
                    운영시간
                  </p>
                  <p className="mt-2 text-base font-bold text-violet-500">
                    {formatOperatingHours(
                      parking.weekdayStart,
                      parking.weekdayEnd,
                    )}
                  </p>
                </div>

                <div className="rounded-2xl bg-amber-50 p-4">
                  <p className="text-xs font-semibold text-amber-500">
                    주차면수
                  </p>
                  <p className="mt-2 text-xl font-extrabold text-amber-500">
                    {formatCapacity(parking.totalSpaces)}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
              <ParkingInfoSection parking={parking} />

              <div className="space-y-6">
                <ParkingActionPanel parking={parking} />
                <ParkingLocationPanel parking={parking} />
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default ParkingDetailPage;
