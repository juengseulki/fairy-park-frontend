import { useEffect, useRef } from "react";

// 카카오 지도 컴포넌트
function KakaoMap({ lat, lng }) {
  // 지도 DOM 참조
  const mapRef = useRef(null);

  useEffect(() => {
    // 카카오 지도 로드
    window.kakao.maps.load(() => {
      const container = mapRef.current;

      // 중심 좌표 설정
      const options = {
        center: new window.kakao.maps.LatLng(lat, lng),
        level: 3, // 확대 레벨
      };

      // 지도 생성
      const map = new window.kakao.maps.Map(container, options);

      // 마커 위치 생성
      const markerPosition = new window.kakao.maps.LatLng(lat, lng);

      // 마커 생성
      const marker = new window.kakao.maps.Marker({
        position: markerPosition,
      });

      // 지도에 마커 표시
      marker.setMap(map);
    });
  }, [lat, lng]);

  return (
    <div
      ref={mapRef}
      style={{
        width: "100%",
        height: "400px",
        borderRadius: "16px",
        marginTop: "20px",
      }}
    />
  );
}

export default KakaoMap;
