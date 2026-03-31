// 백엔드에서 주차장 목록을 가져오는 함수
export async function fetchParkings(keyword = "") {
  // 쿼리스트링을 만들기 위한 객체
  const params = new URLSearchParams();

  // keyword가 있으면 쿼리스트링에 추가
  if (keyword.trim()) {
    params.set("keyword", keyword.trim());
  }

  const queryString = params.toString();

  // keyword가 있으면 검색 URL, 없으면 기본 URL 사용
  const url = queryString
    ? `http://localhost:5000/api/parkings?${queryString}`
    : "http://localhost:5000/api/parkings";

  // 어떤 URL로 요청하는지 확인
  console.log("요청 URL:", url);

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("주차장 데이터를 불러오지 못했습니다.");
  }

  const result = await response.json();

  // 응답 결과 확인
  console.log("응답 데이터:", result);

  return result;
}

// 특정 주차장 상세 정보를 가져오는 함수
export async function fetchParkingById(id) {
  const response = await fetch(`http://localhost:5000/api/parkings/${id}`);

  if (!response.ok) {
    throw new Error("주차장 상세 정보를 불러오지 못했습니다.");
  }

  return response.json();
}
