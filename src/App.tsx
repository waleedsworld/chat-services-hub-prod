import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import ScrollToTop from "@/components/ScrollToTop";

import Index from "./pages/Index";

// Service pages (linked from the side drawer + homepage services grid)
import AnonymousMessage from "./pages/AnonymousMessage";
import EWhatsAppSim from "./pages/EWhatsAppSim";
import OTPService from "./pages/OTPService";
import MarketingLeads from "./pages/MarketingLeads";
import BulkSurveys from "./pages/BulkSurveys";
import APIIntegration from "./pages/APIIntegration";
import TradingBot from "./pages/TradingBot";
import AlertsService from "./pages/AlertsService";

// Campaign + list tooling
import CreateList from "./pages/CreateList";
import CreateCampaign from "./pages/CreateCampaign";
import Campaigns from "./pages/Campaigns";

// API playground
import APITesting from "./pages/APITesting";
import TestAPI from "./pages/TestAPI";
import ReviewNumbers from "./pages/ReviewNumbers";
import V1 from "./pages/V1";

import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<Index />} />

          {/* Services */}
          <Route path="/anonymous-message" element={<AnonymousMessage />} />
          <Route path="/e-whatsapp-sim" element={<EWhatsAppSim />} />
          <Route path="/otp-service" element={<OTPService />} />
          <Route path="/marketing-leads" element={<MarketingLeads />} />
          <Route path="/bulk-surveys" element={<BulkSurveys />} />
          <Route path="/api-integration" element={<APIIntegration />} />
          <Route path="/trading-bot" element={<TradingBot />} />
          <Route path="/alerts-service" element={<AlertsService />} />

          {/* Campaign tooling */}
          <Route path="/create-list" element={<CreateList />} />
          <Route path="/create-campaign" element={<CreateCampaign />} />
          <Route path="/campaigns" element={<Campaigns />} />

          {/* API playground */}
          <Route path="/api-testing" element={<APITesting />} />
          <Route path="/test-api" element={<TestAPI />} />
          <Route path="/review-numbers" element={<ReviewNumbers />} />
          <Route path="/v1" element={<V1 />} />

          {/* Catch-all */}
          <Route path="*" element={<NotFound />} />
        </Routes>
        <Toaster />
      </Router>
    </QueryClientProvider>
  );
}

export default App;
