import { BrowserRouter, Routes, Route } from "react-router-dom";
import MainPage from "../pages/MainPage";
import PhotosPage from "../pages/PhotosPage";

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainPage />} />
        <Route path="/photos" element={<PhotosPage />} />
      </Routes>
    </BrowserRouter>
  );
}