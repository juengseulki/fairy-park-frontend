import { useEffect, useRef } from "react";

// =========================
// 📍 위도 추출 유틸
// =========================
const getLat = (parking) => {
  const value = parking?.latitude ?? parking?.lat;
  const num = Number(value);
  return Number.isNaN(num) ? null : num;
};

// =========================
// 📍 경도 추출 유틸
// =========================
const getLng = (parking) => {
  const value = parking?.longitude ?? parking?.lng;
  const num = Number(value);
  return Number.isNaN(num) ? null : num;
};

function MultiMap({
  parkings,
  selectedParking,
  onSelectParking,
  onBoundsChange,
  userLocation,
  onMoveToCard,
}) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerMapRef = useRef(new Map());
  const infoWindowMapRef = useRef(new Map());
  const currentLocationMarkerRef = useRef(null);
  const currentLocationInfoRef = useRef(null);
  const clustererRef = useRef(null);
  const lastBoundsRef = useRef(null);
  const selectedMarkerIdRef = useRef(null);

  // 처음 bounds 적용 여부
  const hasInitializedBoundsRef = useRef(false);

  // 처음 내 위치로 이동했는지 여부
  const hasMovedToUserLocationRef = useRef(false);

  // =========================
  // 🗺️ 지도 초기 생성
  // =========================
  useEffect(() => {
    if (!window.kakao || !window.kakao.maps) {
      console.error("카카오맵 없음");
      return;
    }

    window.kakao.maps.load(() => {
      const container = mapRef.current;
      if (!container) return;
      if (mapInstanceRef.current) return;

      const map = new window.kakao.maps.Map(container, {
        center: new window.kakao.maps.LatLng(37.5665, 126.978),
        level: 5,
      });

      const clusterer = new window.kakao.maps.MarkerClusterer({
        map,
        averageCenter: true,
        minLevel: 6,
      });

      mapInstanceRef.current = map;
      clustererRef.current = clusterer;

      // =========================
      // 🧭 현재 지도 bounds를 부모로 전달
      // =========================
      const notifyBoundsChange = () => {
        const currentBounds = map.getBounds();
        if (!currentBounds) return;

        const nextBounds = {
          swLat: currentBounds.getSouthWest().getLat(),
          swLng: currentBounds.getSouthWest().getLng(),
          neLat: currentBounds.getNorthEast().getLat(),
          neLng: currentBounds.getNorthEast().getLng(),
        };

        const prevBounds = lastBoundsRef.current;

        const isSameBounds =
          prevBounds &&
          prevBounds.swLat === nextBounds.swLat &&
          prevBounds.swLng === nextBounds.swLng &&
          prevBounds.neLat === nextBounds.neLat &&
          prevBounds.neLng === nextBounds.neLng;

        if (isSameBounds) return;

        lastBoundsRef.current = nextBounds;
        onBoundsChange?.(nextBounds);
      };

      notifyBoundsChange();
      window.kakao.maps.event.addListener(map, "idle", notifyBoundsChange);
    });
  }, [onBoundsChange]);

  // =========================
  // ⭐ 여러 주차장 마커 + 클러스터링
  // =========================
  useEffect(() => {
    if (!window.kakao || !window.kakao.maps) return;
    if (!mapInstanceRef.current || !clustererRef.current) return;

    const map = mapInstanceRef.current;
    const clusterer = clustererRef.current;

    clusterer.clear();

    markerMapRef.current.forEach((marker) => marker.setMap(null));
    infoWindowMapRef.current.forEach((infowindow) => infowindow.close());

    markerMapRef.current = new Map();
    infoWindowMapRef.current = new Map();

    const bounds = new window.kakao.maps.LatLngBounds();
    const markers = [];

    parkings.forEach((parking) => {
      const lat = getLat(parking);
      const lng = getLng(parking);

      if (lat === null || lng === null) return;

      const position = new window.kakao.maps.LatLng(lat, lng);

      const markerImage = new window.kakao.maps.MarkerImage(
        "https://t1.daumcdn.net/localimg/localimages/07/mapapidoc/markerStar.png",
        new window.kakao.maps.Size(24, 35),
      );

      const marker = new window.kakao.maps.Marker({
        position,
        image: markerImage,
      });

      const infowindow = new window.kakao.maps.InfoWindow({
        content: `
          <div style="
            padding:12px 14px;
            max-width:220px;
            font-size:13px;
            line-height:1.5;
            box-sizing:border-box;
            white-space:normal;
          ">
            <div style="
              font-weight:700;
              color:#111827;
              margin-bottom:6px;
              white-space:normal;
              word-break:break-word;
              overflow-wrap:anywhere;
            ">
              ${parking.name}
            </div>

            <div style="
              color:#6b7280;
              margin-bottom:10px;
              white-space:normal;
              word-break:break-word;
              overflow-wrap:anywhere;
            ">
              ${parking.address}
            </div>

            <a
              href="#"
              class="move-to-card-btn"
              data-id="${parking.id}"
              style="
                display:block;
                width:100%;
                height:36px;
                line-height:36px;
                text-align:center;
                text-decoration:none;
                border-radius:10px;
                background:#111827;
                color:#ffffff;
                font-size:12px;
                font-weight:600;
                box-sizing:border-box;
              "
            >
              정보 보기
            </a>
          </div>
        `,
      });

      // 마우스 오버 시 인포윈도우 열기
      window.kakao.maps.event.addListener(marker, "mouseover", () => {
        infowindow.open(map, marker);
      });

      // 마우스 아웃 시 닫기 (선택된 마커 제외)
      window.kakao.maps.event.addListener(marker, "mouseout", () => {
        if (selectedMarkerIdRef.current === parking.id) return;
        infowindow.close();
      });

      // 클릭 시 선택 + 지도 이동 + 카드 이동 버튼 연결
      window.kakao.maps.event.addListener(marker, "click", () => {
        selectedMarkerIdRef.current = parking.id;

        const moveLatLng = new window.kakao.maps.LatLng(lat, lng);
        map.setLevel(4);
        map.panTo(moveLatLng);

        infoWindowMapRef.current.forEach((windowItem) => windowItem.close());
        infowindow.open(map, marker);

        onSelectParking?.(parking);

        setTimeout(() => {
          const button = document.querySelector(
            `.move-to-card-btn[data-id="${parking.id}"]`,
          );

          if (button) {
            button.onclick = (event) => {
              event.preventDefault();
              onMoveToCard?.(parking);
            };
          }
        }, 0);
      });

      markerMapRef.current.set(parking.id, marker);
      infoWindowMapRef.current.set(parking.id, infowindow);

      bounds.extend(position);
      markers.push(marker);
    });

    if (markers.length > 0) {
      clusterer.addMarkers(markers);

      // =========================
      // 🧭 초기 위치 결정
      // 내 위치를 아직 못 받은 상태면 bounds 기준
      // 내 위치가 이미 있으면 userLocation effect가 중심을 잡음
      // =========================
      if (!userLocation && !hasMovedToUserLocationRef.current) {
        map.setBounds(bounds);
      }
    }

    if (
      !hasInitializedBoundsRef.current &&
      markers.length > 0 &&
      !hasMovedToUserLocationRef.current &&
      !userLocation
    ) {
      map.setBounds(bounds);
      hasInitializedBoundsRef.current = true;
    }
  }, [parkings, onSelectParking, onMoveToCard, userLocation]);

  // =========================
  // 🎯 선택된 주차장으로 지도 이동
  // =========================
  useEffect(() => {
    if (!selectedParking) return;
    if (!mapInstanceRef.current) return;
    if (!window.kakao || !window.kakao.maps) return;

    const map = mapInstanceRef.current;
    const marker = markerMapRef.current.get(selectedParking.id);
    const infowindow = infoWindowMapRef.current.get(selectedParking.id);

    const lat = getLat(selectedParking);
    const lng = getLng(selectedParking);

    if (lat === null || lng === null) return;

    selectedMarkerIdRef.current = selectedParking.id;

    const moveLatLng = new window.kakao.maps.LatLng(lat, lng);
    map.setLevel(4);
    map.panTo(moveLatLng);

    infoWindowMapRef.current.forEach((windowItem) => windowItem.close());

    if (marker && infowindow) {
      infowindow.open(map, marker);
    }
  }, [selectedParking]);

  // =========================
  // 📍 내 위치 마커 표시 + 초기 중심 이동
  // =========================
  useEffect(() => {
    if (!userLocation) return;
    if (!mapInstanceRef.current) return;
    if (!window.kakao || !window.kakao.maps) return;

    const map = mapInstanceRef.current;
    const position = new window.kakao.maps.LatLng(
      userLocation.lat,
      userLocation.lng,
    );

    // 기존 내 위치 마커 제거
    if (currentLocationMarkerRef.current) {
      currentLocationMarkerRef.current.setMap(null);
    }

    // 기존 내 위치 인포윈도우 닫기
    if (currentLocationInfoRef.current) {
      currentLocationInfoRef.current.close();
    }

    // 내 위치 마커 생성
    const marker = new window.kakao.maps.Marker({
      position,
    });

    marker.setMap(map);

    const infowindow = new window.kakao.maps.InfoWindow({
      content: `
        <div style="padding:8px 10px; font-size:12px;">
          📍 내 위치
        </div>
      `,
    });

    infowindow.open(map, marker);

    currentLocationMarkerRef.current = marker;
    currentLocationInfoRef.current = infowindow;

    // =========================
    // ⭐ 처음 한 번만 내 위치로 지도 중심 이동
    // =========================
    if (!hasMovedToUserLocationRef.current) {
      map.setCenter(position);
      map.setLevel(4);
      hasMovedToUserLocationRef.current = true;
      hasInitializedBoundsRef.current = true;
    }
  }, [userLocation]);

  return (
    <div
      ref={mapRef}
      className="mb-8 h-80 w-full rounded-3xl border border-gray-200"
    />
  );
}

export default MultiMap;
