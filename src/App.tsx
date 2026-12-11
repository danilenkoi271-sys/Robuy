import { useEffect } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "@/lib/auth";
import { loadRates } from "@/lib/pricing";
import { SmoothScroll, SpotlightEvents } from "@/lib/motion";
import { FloatingTokens } from "@/components/FloatingTokens";
import { CursorGlow } from "@/components/CursorGlow";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import Home from "@/pages/Home";
import Faq from "@/pages/Faq";
import Terms from "@/pages/Terms";
import Auth from "@/pages/Auth";
import Order from "@/pages/Order";
import Support from "@/pages/Support";
import Admin from "@/pages/Admin";
import Dashboard from "@/pages/Dashboard";
import NotFound from "@/pages/NotFound";

export default function App() {
  useEffect(() => { loadRates(); }, []);
  return (
    <BrowserRouter>
      <AuthProvider>
        <SmoothScroll />
        <SpotlightEvents />
        <FloatingTokens />
        <CursorGlow />
        <Nav />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/faq" element={<Faq />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/order/:method?" element={<Order />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/support" element={<Support />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
      </AuthProvider>
    </BrowserRouter>
  );
}
