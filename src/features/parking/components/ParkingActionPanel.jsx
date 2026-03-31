function ParkingActionPanel({ parking }) {
  // parking 데이터가 없으면 렌더링하지 않음
  if (!parking) return null;

  return (
    <section className="rounded-3xl border border-pink-100 bg-white p-6 shadow-sm">
      {/* 상단 타이틀 영역 */}
      <div className="mb-5">
        <p className="text-xs font-semibold tracking-wider text-pink-400">
          ACTION
        </p>
        <h3 className="mt-1 text-xl font-bold text-gray-900">즐겨찾기</h3>
      </div>

      {/* 본문 영역 */}
      <div className="rounded-2xl bg-gray-50 p-4">
        {/* 현재는 즐겨찾기 기능이 없으므로 비활성 버튼으로 표시 */}
        <button
          type="button"
          disabled
          className="flex h-12 w-full cursor-not-allowed items-center justify-center rounded-2xl bg-gray-200 text-sm font-semibold text-gray-400"
        >
          ♡ 즐겨찾기 준비 중
        </button>

        {/* 안내 문구 */}
        <p className="mt-3 text-center text-xs leading-5 text-gray-400">
          즐겨찾기 기능은 추후 로그인 기능과 함께 추가될 예정입니다.
        </p>
      </div>
    </section>
  );
}

export default ParkingActionPanel;
