import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import ParkingList from "../features/parking/components/ParkingList";
import { useParkingsQuery } from "../features/parking/hooks/useParkingsQuery";
import { useDebounce } from "../shared/hooks/useDebounce";

// 자주 검색하는 지역 목록
const quickRegions = ["강남", "잠실", "성수", "여의도", "역삼", "삼성"];

// 기본 이미지 경로
const DEFAULT_PARKING_IMAGE = "/src/shared/image/parking-default.png";

function HomePage() {
  // 페이지 이동을 위한 navigate 함수
  const navigate = useNavigate();

  // 사용자가 입력하는 검색어 상태
  const [keyword, setKeyword] = useState("");

  // 입력 직후마다 요청하지 않고 500ms 뒤에 반영되는 검색어
  const debouncedKeyword = useDebounce(keyword, 500);

  // debounce된 검색어를 기준으로 주차장 목록 조회
  const { data, isLoading, isError, error } =
    useParkingsQuery(debouncedKeyword);

  // 빠른 검색 버튼 클릭 시 검색어를 바로 반영
  const handleQuickSearch = (region) => {
    setKeyword(region);
  };

  // 추천 카드에 보여줄 데이터
  // 현재 검색 결과가 있으면 그중 상위 3개, 없으면 빈 배열
  const featuredParkings = useMemo(() => {
    if (!data?.data) return [];
    return data.data.slice(0, 3);
  }, [data]);

  // 로딩 중일 때 표시할 화면
  if (isLoading) {
    return (
      <main className="min-h-[calc(100vh-73px)] bg-gradient-to-b from-rose-50 via-white to-violet-50">
        <section className="mx-auto max-w-6xl px-5 pb-20 pt-20">
          <div className="rounded-3xl bg-white px-6 py-16 text-center shadow-sm ring-1 ring-black/5">
            <p className="text-base font-semibold text-gray-600">
              주차장 데이터를 불러오는 중입니다...
            </p>
          </div>
        </section>
      </main>
    );
  }

  // 에러 발생 시 표시할 화면
  if (isError) {
    return (
      <main className="min-h-[calc(100vh-73px)] bg-gradient-to-b from-rose-50 via-white to-violet-50">
        <section className="mx-auto max-w-6xl px-5 pb-20 pt-20">
          <div className="rounded-3xl bg-red-50 px-6 py-16 text-center shadow-sm ring-1 ring-red-100">
            <p className="text-base font-semibold text-red-500">
              데이터를 불러오지 못했어요.
            </p>
            <p className="mt-2 text-sm text-red-400">{error.message}</p>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-[calc(100vh-73px)] bg-gradient-to-b from-rose-50 via-white to-violet-50">
      {/* 상단 히어로 섹션 */}
      <section className="mx-auto max-w-6xl px-5 pb-16 pt-20">
        <div className="mx-auto max-w-4xl text-center">
          <span className="mb-5 inline-flex rounded-full bg-pink-100 px-4 py-2 text-sm font-semibold text-pink-600">
            쉽고 빠른 주차장 검색
          </span>

          <h1 className="text-4xl font-extrabold leading-tight text-gray-900 sm:text-5xl md:text-6xl">
            주차장 찾기,
            <br />
            <span className="text-pink-500">이제 더 간편하게</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-gray-600 sm:text-lg">
            지역명이나 주차장명을 검색하고, 위치와 상세 정보까지 한 번에
            확인해보세요.
          </p>
        </div>

        {/* 검색창 영역 */}
        <div className="mx-auto mt-10 max-w-3xl rounded-[2rem] bg-white/90 p-4 shadow-xl ring-1 ring-black/5 backdrop-blur">
          <div className="flex items-center rounded-2xl border border-gray-200 bg-white px-4 py-3 shadow-sm transition focus-within:border-pink-300 focus-within:ring-4 focus-within:ring-pink-100">
            <input
              type="text"
              value={keyword}
              // 입력값이 바뀔 때 keyword 상태 업데이트
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="지역명 또는 주차장명을 입력하세요"
              className="w-full bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-400"
            />
          </div>

          {/* 현재 검색 결과 개수 표시 */}
          <div className="mt-4 text-center">
            <p className="text-sm text-gray-500">
              검색 결과{" "}
              <span className="font-bold text-pink-500">
                {data?.totalCount ?? 0}
              </span>
              개
            </p>
          </div>
        </div>

        {/* 빠른 검색 버튼 영역 */}
        <div className="mt-6 text-center">
          <p className="mb-3 text-sm font-medium text-gray-500">
            많이 찾는 지역
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2">
            {quickRegions.map((region) => (
              <button
                key={region}
                type="button"
                onClick={() => handleQuickSearch(region)}
                className="rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:border-pink-300 hover:bg-pink-50 hover:text-pink-600"
              >
                #{region}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 추천 카드 섹션 */}
      <section className="mx-auto max-w-6xl px-5 pb-10">
        <div className="mb-5 flex items-end justify-between">
          <div>
            <p className="mb-2 text-sm font-semibold text-pink-500">
              RECOMMENDED
            </p>
            <h2 className="text-2xl font-bold text-gray-900">
              추천 주차장 미리 보기
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              현재 검색 결과 중 일부 주차장을 먼저 확인해보세요.
            </p>
          </div>
        </div>

        {featuredParkings.length === 0 ? (
          <div className="rounded-3xl bg-white px-6 py-16 text-center shadow-sm ring-1 ring-black/5">
            <p className="text-base font-semibold text-gray-600">
              검색어를 입력하면 추천 주차장을 보여드릴게요.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            {featuredParkings.map((parking) => (
              <button
                key={parking.id}
                type="button"
                // 상세 페이지로 이동
                onClick={() => navigate(`/parkings/${parking.id}`)}
                className="overflow-hidden rounded-3xl border border-gray-100 bg-white text-left shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <img
                  src={
                    parking.imageUrl || parking.image || DEFAULT_PARKING_IMAGE
                  }
                  alt={parking.name || "주차장 이미지"}
                  // 이미지 로드 실패 시 기본 이미지 사용
                  onError={(e) => {
                    e.currentTarget.src = DEFAULT_PARKING_IMAGE;
                  }}
                  className="h-44 w-full object-cover"
                />

                <div className="p-5">
                  <div className="mb-3 flex items-start justify-between gap-3">
                    <h3 className="text-lg font-bold text-gray-900">
                      {parking.name || "이름 없음"}
                    </h3>

                    <span className="rounded-full bg-pink-50 px-3 py-1 text-xs font-semibold text-pink-600">
                      추천
                    </span>
                  </div>

                  <p className="mb-2 text-sm text-gray-500">
                    {parking.address || "주소 정보 없음"}
                  </p>

                  <p className="text-sm font-semibold text-pink-600">
                    {parking.type || "주차장"}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* 주차장 목록 섹션 */}
      <section className="mx-auto max-w-6xl px-5 py-10">
        <div className="mb-6">
          <p className="mb-2 text-sm font-semibold text-violet-500">
            PARKING LIST
          </p>
          <h2 className="text-2xl font-bold text-gray-900">전체 주차장 목록</h2>
          <p className="mt-1 text-sm text-gray-500">
            검색 조건에 맞는 주차장 목록을 확인해보세요.
          </p>
        </div>

        <ParkingList parkings={data?.data || []} />
      </section>

      {/* 서비스 장점 섹션 */}
      <section className="mx-auto max-w-6xl px-5 py-10">
        <div className="rounded-[2rem] bg-white p-6 shadow-sm">
          <div className="mb-6 text-center">
            <p className="mb-2 text-sm font-semibold text-violet-500">WHY US</p>
            <h2 className="text-2xl font-bold text-gray-900">
              이런 점이 편리해요
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-3xl bg-gray-50 p-6">
              <div className="mb-3 text-2xl">🔎</div>
              <h3 className="mb-2 text-lg font-bold text-gray-900">
                빠른 검색
              </h3>
              <p className="text-sm leading-6 text-gray-600">
                지역명이나 주차장명을 입력해 원하는 장소를 빠르게 찾을 수
                있어요.
              </p>
            </div>

            <div className="rounded-3xl bg-gray-50 p-6">
              <div className="mb-3 text-2xl">🗺️</div>
              <h3 className="mb-2 text-lg font-bold text-gray-900">
                지도 기반 탐색
              </h3>
              <p className="text-sm leading-6 text-gray-600">
                검색 결과를 지도와 함께 확인하면서 위치를 직관적으로 비교할 수
                있어요.
              </p>
            </div>

            <div className="rounded-3xl bg-gray-50 p-6">
              <div className="mb-3 text-2xl">📍</div>
              <h3 className="mb-2 text-lg font-bold text-gray-900">
                상세 정보 확인
              </h3>
              <p className="text-sm leading-6 text-gray-600">
                주차장 상세 페이지에서 위치와 기본 정보를 더 자세히 확인할 수
                있어요.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 하단 CTA 섹션 */}
      <section className="mx-auto max-w-6xl px-5 pb-20 pt-4">
        <div className="rounded-[2rem] bg-gray-900 px-6 py-12 text-center text-white shadow-sm">
          <p className="mb-3 text-sm font-semibold text-pink-300">START NOW</p>
          <h2 className="mb-4 text-3xl font-extrabold">
            지금 바로 주차장을 검색해보세요
          </h2>
          <p className="mx-auto mb-8 max-w-2xl text-sm leading-6 text-gray-300 sm:text-base">
            원하는 지역과 주차장 정보를 한 번에 확인하고, 편하게 주차장을
            찾아보세요.
          </p>

          <button
            type="button"
            // 입력창 위치로 스크롤 이동
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="rounded-2xl bg-pink-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-pink-600"
          >
            검색 시작하기
          </button>
        </div>
      </section>
    </main>
  );
}

export default HomePage;
