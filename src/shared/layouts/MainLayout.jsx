import { Outlet } from "react-router-dom";
import Header from "../components/Header";

function MainLayout() {
  return (
    <div className="min-h-screen bg-pink-50/30">
      <Header /> {/* 공통 헤더 */}
      <main>
        <Outlet /> {/* 페이지 바뀌는 부분 */}
      </main>
    </div>
  );
}

export default MainLayout;
