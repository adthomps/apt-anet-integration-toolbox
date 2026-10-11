import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import HomePage from "./pages/HomePage";
import OverviewPage from "./pages/OverviewPage";
import DemoPage from "./pages/DemoPage";
import GuidePage from "./pages/GuidePage";
import ApiExamplesPage from "./pages/ApiExamplesPage";
import AIExamplesPage from "./pages/AIExamplesPage";
import DiagramsPage from "./pages/DiagramsPage";
import FeatureMatrixPage from "./pages/FeatureMatrixPage";
import ReferencePage from "./pages/ReferencePage";
import WebhookHealthPage from "./pages/WebhookHealthPage";
import DiagnosticsPage from "./pages/DiagnosticsPage";
import SilentPostActivityPage from "./pages/SilentPostActivityPage";
import ReturnPolicyPage from "./pages/ReturnPolicyPage";
import CancelPolicyPage from "./pages/CancelPolicyPage";
import VasMapPage from "./pages/VasMapPage";
import SiteHeader from "./components/SiteHeader";
import SiteFooter from "./components/SiteFooter";

import NotFound from "./pages/NotFound";
import PaymentResult from "./pages/PaymentResult";
import ReceiptMethodsPage from "./pages/ReceiptMethodsPage";

import OrderDetails from "./pages/OrderDetails";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <SiteHeader />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/overview/:methodId" element={<OverviewPage />} />
          <Route path="/demo/:methodId" element={<DemoPage />} />
          <Route path="/guides/:methodId" element={<GuidePage />} />
          <Route path="/api/:methodId" element={<ApiExamplesPage />} />
          <Route path="/ai/:methodId" element={<AIExamplesPage />} />
          <Route path="/diagrams/:methodId" element={<DiagramsPage />} />
          <Route path="/vas-map" element={<VasMapPage />} />
          <Route path="/feature-matrix" element={<FeatureMatrixPage />} />
          <Route path="/reference" element={<ReferencePage />} />
          <Route path="/reference/:familyId" element={<ReferencePage />} />
          <Route path="/reference/webhooks/activity" element={<WebhookHealthPage />} />
          <Route path="/diagnostics" element={<DiagnosticsPage />} />
          <Route path="/reference/silent-post/activity" element={<SilentPostActivityPage />} />
          <Route path="/policies/return-policy" element={<ReturnPolicyPage />} />
          <Route path="/policies/cancel-policy" element={<CancelPolicyPage />} />
          <Route path="/payment-result" element={<PaymentResult />} />
          <Route path="/receipt/:methodId/:mode" element={<ReceiptMethodsPage />} />
          <Route path="/orders/:id" element={<OrderDetails />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
        <SiteFooter />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
