import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Splash from "./pages/Splash";
import Onboarding from "./pages/Onboarding";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Coach from "./pages/Coach";
import Camera from "./pages/Camera";
import FocusArea from "./pages/FocusArea";
import Parent from "./pages/Parent";
import Paywall from "./pages/Paywall";
import Upload from "./pages/Upload";
import Session from "./pages/Session";
import History from "./pages/History";
import HistoryDetail from "./pages/HistoryDetail";
import HistoryShotDetail from "./pages/HistoryShotDetail";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Splash />} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/coach" element={<Coach />} />
        <Route path="/camera" element={<Camera />} />
        <Route path="/focus/:area" element={<FocusArea />} />
        <Route path="/parent" element={<Parent />} />
        <Route path="/paywall" element={<Paywall />} />
        <Route path="/upload" element={<Upload />} />
        <Route path="/session" element={<Session />} />
        <Route path="/history" element={<History />} />
        <Route path="/history/shot/:shot" element={<HistoryShotDetail />} />
        <Route path="/history/:id" element={<HistoryDetail />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
