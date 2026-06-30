import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import MultiMap from "../features/parking/components/MultiMap";
import ParkingList from "../features/parking/components/ParkingList";
import NearbyRecommendations from "../features/parking/components/NearbyRecommendations";
import SearchResultHeader from "../features/parking/components/SearchResultHeader";
import { fetchRecommendedParkings } from "../features/parking/api/parkingApi";
import { useParkingsQuery } from "../features/parking/hooks/useParkingsQuery";
import SearchBar from "../shared/components/SearchBar";

const SEARCH_PAGE_STORAGE_KEY = "fairypark-search-page-state";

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
  const [nearbyRecommendations, setNearbyRecommendations] = useState([]);
  const [isNearbyLoading, setIsNearbyLoading] = useState(false);
  const [scrollTargetParkingId, setScrollTargetParkingId] = useState(null);

  const hasRestoredRef = useRef(false);
  const listSectionRef = useRef(null);

  const parkings = useMemo(() => data?.data || [], [data]);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(SEARCH_PAGE_STORAGE_KEY);
      if (!saved) return;

      const parsed = JSON.parse(saved);

      if (parsed.selectedParking) {
        setSelectedParking(parsed.selectedParking);
      }

      if (parsed.mapBounds) {
        setMapBounds(parsed.mapBounds);
      }
    } catch (error) {
      console.error("검색 상태 복원 실패:", error);
    } finally {
      hasRestoredRef.current = true;
    }
  }, []);

  useEffect(() => {
    if (!hasRestoredRef.current) return;
    setSelectedParking(null);
  }, [queryKeyword]);

  useEffect(() => {
    try {
      sessionStorage.setItem(
        SEARCH_PAGE_STORAGE_KEY,
        JSON.stringify({
          selectedParking,
          mapBounds,
        }),
      );
    } catch (error) {
      console.error("검색 상태 저장 실패:", error);
    }
  }, [selectedParking, mapBounds]);

  useEffect(() => {
    if (queryLat && queryLng) {
      setUserLocation({
        lat: Number(queryLat),
        lng: Number(queryLng),
      });
      return;
    }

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
  }, [queryLat, queryLng]);

  useEffect(() => {
    if (!userLocation?.lat || !userLocation?.lng) {
      setNearbyRecommendations([]);
      return;
    }

    let isCancelled = false;

    async function loadRecommendations() {
      try {
        setIsNearbyLoading(true);

        const result = await fetchRecommendedParkings(
          userLocation.lat,
          userLocation.lng,
        );

        if (!isCancelled) {
          setNearbyRecommendations(result.data || []);
        }
      } catch (error) {
        console.error(error);

        if (!isCancelled) {
          setNearbyRecommendations([]);
        }
      } finally {
        if (!isCancelled) {
          setIsNearbyLoading(false);
        }
      }
    }

    loadRecommendations();

    return () => {
      isCancelled = true;
    };
  }, [userLocation]);
  useEffect(() => {
    if (!selectedParking) return;
    if (!parkings.length) return;

    const exists = parkings.some(
      (parking) => parking.id === selectedParking.id,
    );

    if (!exists) {
      setSelectedParking(null);
    }
  }, [parkings, selectedParking]);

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
    setScrollTargetParkingId(parking.id);

    requestAnimationFrame(() => {
      listSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  };

  const handleCardScrollComplete = () => {
    setScrollTargetParkingId(null);
  };

  if (isLoading) {
    return (
      <main className="min-h-[calc(100vh-73px)] bg-gradient-to-b from-rose-50 via-white to-violet-50">
        <section className="mx-auto max-w-6xl px-5 py-12">
          <div className="rounded-3xl bg-white px-6 py-16 text-center shadow-sm ring-1 ring-black/5">
            <p className="text-lg font-semibold text-gray-700">
              데이터를 불러오는 중입니다...
            </p>
          </div>
        </section>
      </main>
    );
  }

  if (isError) {
    return (
      <main className="min-h-[calc(100vh-73px)] bg-gradient-to-b from-rose-50 via-white to-violet-50">
        <section className="mx-auto max-w-6xl px-5 py-12">
          <div className="rounded-3xl border border-red-200 bg-red-50 px-6 py-16 text-center">
            <p className="text-lg font-semibold text-red-600">
              {error?.message || "주차장 데이터를 불러오지 못했습니다."}
            </p>
          </div>
        </section>
      </main>
    );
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
                주차장 검색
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

        <SearchResultHeader
          keyword={queryKeyword}
          resultCount={parkings.length}
        />

        {isNearbyLoading ? null : (
          <NearbyRecommendations
            nearbyRecommendations={nearbyRecommendations}
            onSelectParking={handleSelectParking}
            onMoveToCard={handleMoveToCard}
          />
        )}

        <div className="mb-8 rounded-3xl bg-white px-6 py-5 shadow-sm ring-1 ring-black/5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-gray-700">
                총 <span className="text-pink-500">{parkings.length}</span>개의
                주차장
              </p>
              <p className="mt-1 text-sm text-gray-500">
                지도에서 마커를 누르거나 아래 카드에서 자세한 정보를
                확인해보세요.
              </p>
            </div>

            {userLocation && (
              <div className="rounded-full bg-violet-50 px-4 py-2 text-sm font-semibold text-violet-600">
                📍 현재 위치 기반 탐색 가능
              </div>
            )}
          </div>
        </div>

        <MultiMap
          parkings={parkings}
          selectedParking={selectedParking}
          onSelectParking={handleSelectParking}
          onBoundsChange={handleBoundsChange}
          userLocation={userLocation}
          onMoveToCard={handleMoveToCard}
        />

        <section ref={listSectionRef}>
          <div className="mb-6">
            <p className="mb-2 text-sm font-semibold text-violet-500">
              PARKING LIST
            </p>
            <h2 className="text-2xl font-bold text-gray-900">주차장 목록</h2>
            <p className="mt-1 text-sm text-gray-500">
              검색 결과를 카드 형태로 확인해보세요.
            </p>
          </div>

          <ParkingList
            parkings={parkings}
            selectedParking={selectedParking}
            onSelectParking={handleSelectParking}
            shouldScrollIntoView
            scrollTargetParkingId={scrollTargetParkingId}
            onCardScrollComplete={handleCardScrollComplete}
          />
        </section>
      </section>
    </main>
  );
}

export default SearchPage;
