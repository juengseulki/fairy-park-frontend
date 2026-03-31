import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function SearchBar({ initialKeyword = "" }) {
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState(initialKeyword);
  const [isLocating, setIsLocating] = useState(false);

  useEffect(() => {
    setKeyword(initialKeyword);
  }, [initialKeyword]);

  // =========================
  // 🔍 검색 제출
  // =========================
  const handleSubmit = (e) => {
    e.preventDefault();

    const trimmedKeyword = keyword.trim();
    if (!trimmedKeyword) return;

    navigate(`/search?keyword=${encodeURIComponent(trimmedKeyword)}`);
  };

  // =========================
  // 📍 내 위치로 이동
  // =========================
  const handleMoveToMyLocation = () => {
    if (!navigator.geolocation) {
      alert("이 브라우저에서는 위치 정보를 지원하지 않습니다.");
      return;
    }

    setIsLocating(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;

        navigate(`/search?lat=${lat}&lng=${lng}`);
        setIsLocating(false);
      },
      () => {
        alert("위치 정보를 가져오지 못했습니다.");
        setIsLocating(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      },
    );
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex w-full flex-col gap-3 sm:flex-row sm:items-center"
    >
      <input
        type="text"
        value={keyword}
        onChange={(e) => setKeyword(e.target.value)}
        placeholder="지역명 또는 주차장명을 입력하세요"
        className="h-14 flex-1 rounded-2xl border border-gray-200 bg-white px-5 text-base text-gray-900 outline-none placeholder:text-gray-400 focus:border-pink-400"
      />

      <div className="flex gap-3">
        <button
          type="button"
          onClick={handleMoveToMyLocation}
          disabled={isLocating}
          className="h-14 rounded-2xl border border-pink-200 bg-white px-5 text-base font-semibold text-pink-500 transition hover:bg-pink-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLocating ? "위치 확인 중..." : "내 위치"}
        </button>

        <button
          type="submit"
          className="h-14 rounded-2xl bg-pink-500 px-6 text-base font-semibold text-white transition hover:bg-pink-600"
        >
          검색하기
        </button>
      </div>
    </form>
  );
}

export default SearchBar;
