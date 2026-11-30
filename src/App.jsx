import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

const Home = lazy(() => import("./pages/Home"));
const Awareness = lazy(() => import("./pages/Awareness"));
const Challenges = lazy(() => import("./pages/Challenges"));
const Assessment = lazy(() => import("./pages/Assessment"));
const Chatbot = lazy(() => import("./pages/Chatbot"));
const Profile = lazy(() => import("./pages/Profile"));

const PageLoader = () => (
  <div className="flex min-h-[60vh] items-center justify-center">
    <div className="h-8 w-8 animate-spin rounded-full border-2 border-cyan-500 border-t-transparent" />
  </div>
);

const App = () => {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-300 dark:bg-[#050816] dark:text-slate-100">
        <Navbar />

        <main>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/awareness" element={<Awareness />} />
              <Route path="/challenges" element={<Challenges />} />
              <Route path="/assessment" element={<Assessment />} />
              <Route path="/chatbot" element={<Chatbot />} />
              <Route path="/profile" element={<Profile />} />
            </Routes>
          </Suspense>
        </main>

        <Footer />
      </div>
    </BrowserRouter>
  );
};

export default App;
