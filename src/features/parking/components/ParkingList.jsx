import ParkingCard from "./ParkingCard";

function ParkingList({
  parkings,
  selectedParking,
  onSelectParking,
  shouldScrollIntoView = false,
  scrollTargetParkingId = null,
  onCardScrollComplete,
}) {
  if (!parkings.length) {
    return (
      <div className="rounded-3xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center shadow-sm">
        <p className="text-lg font-semibold text-gray-700">
          조건에 맞는 주차장을 찾지 못했어요.
        </p>
        <p className="mt-2 text-sm text-gray-500">
          검색어를 바꾸거나 다시 검색해보세요.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
      {parkings.map((parking) => (
        <ParkingCard
          key={parking.id}
          parking={parking}
          onSelect={onSelectParking}
          isSelected={selectedParking?.id === parking.id}
          shouldScrollIntoView={
            shouldScrollIntoView && scrollTargetParkingId === parking.id
          }
          onScrollComplete={onCardScrollComplete}
        />
      ))}
    </div>
  );
}

export default ParkingList;
