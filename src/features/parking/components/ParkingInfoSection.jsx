// 한 줄 정보 표시용 행 컴포넌트
function InfoRow({ label, value, highlight = false }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-gray-100 py-4 last:border-b-0">
      <span className="shrink-0 text-sm font-medium text-gray-500">
        {label}
      </span>
      <span
        className={`text-right text-sm font-semibold leading-6 ${
          highlight ? "text-pink-500" : "text-gray-800"
        }`}
      >
        {value || "정보 없음"}
      </span>
    </div>
  );
}

// 섹션 카드 공통 레이아웃 컴포넌트
function SectionCard({ title, children }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-gray-50 px-4 sm:px-5">
      <h4 className="border-b border-gray-100 py-4 text-sm font-bold text-gray-900">
        {title}
      </h4>
      {children}
    </div>
  );
}

// 운영시간 포맷 함수
function formatOperatingHours(start, end) {
  // 시작/종료 시간이 모두 없으면 정보 없음 반환
  if (!start || !end) return "정보 없음";

  // 예: 0900 -> 09:00 형식으로 변환
  const formatTime = (time) => {
    if (!time || time.length !== 4) return time;
    return `${time.slice(0, 2)}:${time.slice(2)}`;
  };

  return `${formatTime(start)} ~ ${formatTime(end)}`;
}

// 주차면 수 포맷 함수
function formatCapacity(capacity) {
  // 값이 없으면 정보 없음 반환
  if (capacity == null || capacity === "") return "정보 없음";
  return `${capacity}면`;
}

// 기본 요금 포맷 함수
function formatBasicFee(parking) {
  // basicCharge가 있으면 우선 사용
  if (parking?.basicCharge) {
    return `${Number(parking.basicCharge).toLocaleString()}원`;
  }

  // basicFee가 있으면 사용
  if (parking?.basicFee) {
    return `${Number(parking.basicFee).toLocaleString()}원`;
  }

  return "정보 없음";
}

// 추가 요금 포맷 함수
function formatAdditionalFee(parking) {
  // addCharge가 있으면 사용
  if (parking?.addCharge) {
    return `${Number(parking.addCharge).toLocaleString()}원`;
  }

  return "정보 없음";
}

// 1일권 포맷 함수
function formatDayTicket(parking) {
  // dayCmmtkt가 있으면 표시
  if (parking?.dayCmmtkt) {
    return `${Number(parking.dayCmmtkt).toLocaleString()}원`;
  }

  return "정보 없음";
}

// 월정기권 포맷 함수
function formatMonthlyTicket(parking) {
  // monthCmmtkt가 있으면 표시
  if (parking?.monthCmmtkt) {
    return `${Number(parking.monthCmmtkt).toLocaleString()}원`;
  }

  return "정보 없음";
}

// 요금 유형 라벨 반환 함수
function formatFeeType(parking) {
  // feeInfo가 있으면 그대로 사용
  if (parking?.feeInfo) return parking.feeInfo;

  // 기본 요금 정보가 있으면 유료로 간주
  if (parking?.basicCharge || parking?.basicFee) return "유료";

  return "정보 확인 필요";
}

// 요금 유형에 따른 스타일 반환 함수
function getFeeTypeStyle(parking) {
  // feeInfo가 있으면 해당 값을 기준으로 라벨/스타일 구성
  if (parking?.feeInfo) {
    return {
      label: parking.feeInfo,
      className: "bg-pink-50 text-pink-500",
    };
  }

  // 기본 요금이 있으면 유료 스타일
  if (parking?.basicCharge || parking?.basicFee) {
    return {
      label: "유료",
      className: "bg-pink-50 text-pink-500",
    };
  }

  // 그 외에는 확인 필요 스타일
  return {
    label: "정보 확인 필요",
    className: "bg-gray-100 text-gray-600",
  };
}

// 주차장 기본 정보 섹션 컴포넌트
function ParkingInfoSection({ parking }) {
  // parking 데이터가 없으면 렌더링하지 않음
  if (!parking) return null;

  // 요금 유형 스타일 정보
  const feeType = getFeeTypeStyle(parking);

  return (
    <section className="rounded-3xl border border-pink-100 bg-white p-6 shadow-sm">
      {/* 상단 제목 영역 */}
      <div className="mb-5">
        <p className="text-xs font-semibold tracking-wider text-pink-400">
          INFO
        </p>
        <h3 className="mt-1 text-xl font-bold text-gray-900">기본 정보</h3>
      </div>

      {/* 요약 카드 영역 */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl bg-white p-4 ring-1 ring-gray-100">
          <p className="text-xs font-semibold text-gray-400">요금 구분</p>
          <div className="mt-2">
            <span
              className={`inline-flex rounded-full px-3 py-1 text-sm font-bold ${feeType.className}`}
            >
              {feeType.label}
            </span>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-4 ring-1 ring-gray-100">
          <p className="text-xs font-semibold text-gray-400">주차면수</p>
          <p className="mt-2 text-2xl font-extrabold text-violet-500">
            {formatCapacity(parking.totalSpaces ?? parking.capacity)}
          </p>
        </div>
      </div>

      {/* 상세 정보 카드들 */}
      <div className="mt-5 space-y-4">
        <SectionCard title="운영 정보">
          <InfoRow label="주소" value={parking.address || "주소 정보 없음"} />
          <InfoRow
            label="평일 운영시간"
            value={formatOperatingHours(
              parking.weekdayStart || parking.operatingStart,
              parking.weekdayEnd || parking.operatingEnd,
            )}
          />
          <InfoRow
            label="토요일 운영시간"
            value={formatOperatingHours(
              parking.saturdayStart,
              parking.saturdayEnd,
            )}
          />
          <InfoRow
            label="공휴일 운영시간"
            value={formatOperatingHours(
              parking.holidayStart,
              parking.holidayEnd,
            )}
          />
        </SectionCard>

        <SectionCard title="요금 정보">
          <InfoRow label="요금 구분" value={formatFeeType(parking)} />
          <InfoRow
            label="기본 요금"
            value={formatBasicFee(parking)}
            highlight
          />
          <InfoRow label="추가 요금" value={formatAdditionalFee(parking)} />
          <InfoRow label="1일권" value={formatDayTicket(parking)} />
          <InfoRow label="월정기권" value={formatMonthlyTicket(parking)} />
        </SectionCard>

        <SectionCard title="부가 정보">
          <InfoRow
            label="전화번호"
            value={parking.phoneNumber || "전화번호 정보 없음"}
          />
          <InfoRow
            label="운영 기관"
            value={parking.institutionName || "운영 기관 정보 없음"}
          />
        </SectionCard>
      </div>
    </section>
  );
}

export default ParkingInfoSection;
