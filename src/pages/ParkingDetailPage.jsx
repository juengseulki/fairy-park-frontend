import { Link, useParams } from "react-router-dom";
import { useParkingDetailQuery } from "../features/parking/hooks/useParkingDetailQuery";
import ParkingActionPanel from "../features/parking/components/ParkingActionPanel";
import ParkingLocationPanel from "../features/parking/components/ParkingLocationPanel";
import ParkingInfoSection from "../features/parking/components/ParkingInfoSection";

// 기본 이미지
const DEFAULT_PARKING_IMAGE = "/src/shared/image/parking-default.png";

function ParkingDetailPage() {
  // URL에서 id 가져오기
  const { id } = useParams();

  // 상세 데이터 조회
  const {
    data: parking,
    isLoading,
    isError,
    error,
  } = useParkingDetailQuery(id);

  // 🔄 로딩 상태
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

  // ❌ 에러 상태
  if (isError || !parking) {
    return (
      <main className="min-h-[calc(100vh-73px)] bg-gradient-to-b from-rose-50 via-white to-pink-100/60">
        <section className="mx-auto max-w-6xl px-5 py-20">
          <div className="rounded-3xl bg-white px-6 py-16 text-center shadow-sm ring-1 ring-black/5">
            <p className="text-lg font-semibold text-gray-700">
              {error?.message || "주차장 정보를 찾을 수 없습니다."}
            </p>

            <Link
              to="/"
              className="mt-6 inline-flex rounded-2xl bg-gray-900 px-5 py-3 text-sm font-semibold text-white hover:bg-gray-700"
            >
              목록으로 돌아가기
            </Link>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-[calc(100vh-73px)] bg-gradient-to-b from-rose-50 via-white to-pink-100/60">
      <section className="mx-auto max-w-6xl px-5 py-10">
        {/* 상단 헤더 */}
        <div className="mb-6 rounded-[28px] bg-white px-6 py-8 shadow-sm ring-1 ring-black/5">
          <div className="flex items-center justify-between">
            <div>
              <p className="mb-2 text-xs font-semibold tracking-wider text-pink-400">
                DETAIL
              </p>
              <h1 className="text-3xl font-extrabold text-gray-900">
                주차장 상세 정보
              </h1>
            </div>

            <Link
              to="/search"
              className="rounded-2xl bg-gray-900 px-4 py-2 text-sm font-semibold text-white hover:bg-gray-700"
            >
              ← 검색으로
            </Link>
          </div>
        </div>

        {/* 메인 카드 */}
        <div className="overflow-hidden rounded-[32px] bg-white shadow-sm ring-1 ring-black/5">
          {/* 이미지 */}
          <img
            src={parking.imageUrl || parking.image || DEFAULT_PARKING_IMAGE}
            alt={parking.name}
            onError={(e) => {
              e.currentTarget.src = DEFAULT_PARKING_IMAGE;
            }}
            className="h-72 w-full object-cover"
          />

          <div className="p-6">
            {/* 제목 영역 */}
            <div className="mb-8">
              <h2 className="text-3xl font-extrabold text-gray-900">
                {parking.name || "이름 없음"}
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                {parking.address || "주소 정보 없음"}
              </p>
            </div>

            {/* 핵심 레이아웃 */}
            <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
              {/* 왼쪽: 정보 */}
              <div className="space-y-6">
                <ParkingInfoSection parking={parking} />
              </div>

              {/* 오른쪽: 액션 + 지도 */}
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
