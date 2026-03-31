import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import ParkingList from "../features/parking/components/ParkingList";
import MultiMap from "../features/parking/components/MultiMap";
import { useParkingsQuery } from "../features/parking/hooks/useParkingsQuery";
import SearchBar from "../shared/components/SearchBar";

function SearchPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const queryKeyword = searchParams.get("keyword") || "";
  const queryLat = searchParams.get("lat");
  const queryLng = searchParams.get("lng");

  const { data, isLoading, isError, error } = useParkingsQuery(queryKeyword);

  const [selectedParking, setSelectedParking] = useState(null);
  const [mapBounds, setMapBounds] = useState(null);
  const [userLocation, setUserLocation] = useState(null);

  const listSectionRef = useRef(null);

  const parkings = useMemo(() => data?.data || [], [data]);

  const activeParking = useMemo(() => {
    if (!parkings.length) return null;
    if (!selectedParking) return parkings[0];

    const matchedParking = parkings.find(
      (parking) => parking.id === selectedParking.id,
    );

    return matchedParking || parkings[0];
  }, [parkings, selectedParking]);

  useEffect(() => {
    if (queryLat && queryLng) return;

    if (!navigator.geolocation) return;

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      },
      () => {
        setUserLocation(null);
      },
    );
  }, []);

  const handleMoveHome = () => {
    navigate("/");
  };

  const handleSelectParking = (parking) => {
    setSelectedParking(parking);
  };

  const handleBoundsChange = (bounds) => {
    setMapBounds(bounds);
  };

  const handleMoveToCard = (parking) => {
    setSelectedParking(parking);

    if (listSectionRef.current) {
      listSectionRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  if (isLoading) {
    return <div>로딩 중...</div>;
  }

  if (isError) {
    return <div>{error.message}</div>;
  }

  return (
    <main className="min-h-[calc(100vh-73px)] bg-gradient-to-b from-rose-50 via-white to-violet-50">
      <section className="mx-auto max-w-6xl px-5 py-12">
        <div className="mb-8 rounded-[28px] bg-white px-6 py-8 shadow-sm ring-1 ring-black/5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="mb-2 text-xs font-semibold tracking-wider text-pink-400">
                SEARCH
              </p>
              <h1 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
                주차장 검색 결과
              </h1>
            </div>

            <button
              type="button"
              onClick={handleMoveHome}
              className="inline-flex rounded-2xl bg-gray-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-gray-700"
            >
              ← 홈으로
            </button>
          </div>
        </div>

        <div className="mb-8 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-black/5">
          <label className="mb-3 block text-sm font-semibold text-gray-700">
            검색어 입력
          </label>

          <SearchBar initialKeyword={queryKeyword} />
        </div>

        <div className="mb-8 rounded-3xl bg-white px-6 py-5 shadow-sm ring-1 ring-black/5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-pink-500">
                RESULT SUMMARY
              </p>
              <h2 className="mt-1 text-xl font-bold text-gray-900">
                {queryKeyword
                  ? `"${queryKeyword}" 검색 결과`
                  : "전체 주차장 검색 결과"}
              </h2>
            </div>

            <div className="text-sm text-gray-500">
              <p>
                총{" "}
                <span className="font-bold text-pink-500">
                  {data?.totalCount ?? 0}
                </span>
                개의 주차장이 검색되었습니다.
              </p>

              {mapBounds && (
                <p className="mt-1 text-xs text-gray-400">
                  현재 지도 범위 기준으로 위치를 확인 중입니다.
                </p>
              )}
            </div>
          </div>
        </div>

        <section className="mb-8">
          <MultiMap
            parkings={parkings}
            selectedParking={activeParking}
            onSelectParking={handleSelectParking}
            onBoundsChange={handleBoundsChange}
            userLocation={userLocation}
            onMoveToCard={handleMoveToCard}
          />
        </section>

        <section ref={listSectionRef}>
          <ParkingList
            parkings={parkings}
            selectedParking={activeParking}
            onSelectParking={handleSelectParking}
          />
        </section>
      </section>
    </main>
  );
}

export default SearchPage;
