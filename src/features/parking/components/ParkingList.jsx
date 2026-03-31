import ParkingCard from "./ParkingCard.jsx";

function ParkingList({ parkings }) {
  return (
    <ul style={{ listStyle: "none", padding: 0 }}>
      {parkings.map((parking) => (
        <ParkingCard key={parking.id} parking={parking} />
      ))}
    </ul>
  );
}

export default ParkingList;
