import { useQuery } from "@tanstack/react-query";
import { fetchParkings } from "../api/parkingApi";

// 주차장 목록 조회용 커스텀 훅
export function useParkingsQuery(keyword) {
  return useQuery({
    // keyword가 바뀔 때마다 새 쿼리 실행
    queryKey: ["parkings", keyword],

    // 현재 keyword로 API 호출
    queryFn: () => fetchParkings(keyword),

    // 5분 동안 캐싱 유지
    staleTime: 1000 * 60 * 5,
  });
}
