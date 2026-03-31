import { useQuery } from "@tanstack/react-query";
import { fetchParkingById } from "../api/parkingApi";

// 주차장 상세 조회용 커스텀 훅
export function useParkingDetailQuery(id) {
  return useQuery({
    queryKey: ["parking", id],
    queryFn: () => fetchParkingById(id),
    enabled: !!id,
  });
}
