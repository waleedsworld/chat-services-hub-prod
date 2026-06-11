import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Suspense, lazy } from "react";
import { Toaster } from "@/components/ui/toaster";
import ScrollToTop from "@/components/ScrollToTop";
import { AbTestingProvider } from "@/lib/ab-testing";

// The landing page is the first thing every visitor sees, so keep it in the
// main bundle. Every other route is code-split and fetched on demand, which
// keeps the initial payload small and speeds up first paint.
import Index from "./pages/Index";

// Service pages (linked from the side drawer + homepage services grid)
const AnonymousMessage = lazy(() => import("./pages/AnonymousMessage"));
const EWhatsAppSim = lazy(() => import("./pages/EWhatsAppSim"));
const OTPService = lazy(() => import("./pages/OTPService"));
const MarketingLeads = lazy(() => import("./pages/MarketingLeads"));
const BulkSurveys = lazy(() => import("./pages/BulkSurveys"));
const APIIntegration = lazy(() => import("./pages/APIIntegration"));
const TradingBot = lazy(() => import("./pages/TradingBot"));
const AlertsService = lazy(() => import("./pages/AlertsService"));

// Campaign + list tooling
const CreateList = lazy(() => import("./pages/CreateList"));
const CreateCampaign = lazy(() => import("./pages/CreateCampaign"));
const Campaigns = lazy(() => import("./pages/Campaigns"));

// API playground
const APITesting = lazy(() => import("./pages/APITesting"));
const TestAPI = lazy(() => import("./pages/TestAPI"));
const ReviewNumbers = lazy(() => import("./pages/ReviewNumbers"));
const V1 = lazy(() => import("./pages/V1"));

const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient();

function PageFallback() {
  return (
    <div
      className="flex min-h-screen items-center justify-center bg-background"
      role="status"
      aria-label="Loading"
    >
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-muted border-t-primary" />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AbTestingProvider>
        <Router>
          <ScrollToTop />
          <Suspense fallback={<PageFallback />}>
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
          </Suspense>
          <Toaster />
        </Router>
      </AbTestingProvider>
    </QueryClientProvider>
  );
}

export default App;
