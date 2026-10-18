import { lazy, Suspense } from 'react';
import { useLocation } from 'react-router-dom';
import RouteBoundary from './components/RouteBoundary';
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import HomePage from "./pages/HomePage";
import SiteHeader from "./components/SiteHeader";
import SiteFooter from "./components/SiteFooter";



const OverviewPage = lazy(() => import('./pages/OverviewPage'));
const DemoPage = lazy(() => import('./pages/DemoPage'));
const GuidePage = lazy(() => import('./pages/GuidePage'));
const ApiExamplesPage = lazy(() => import('./pages/ApiExamplesPage'));
const AIExamplesPage = lazy(() => import('./pages/AIExamplesPage'));
const DiagramsPage = lazy(() => import('./pages/DiagramsPage'));
const FeatureMatrixPage = lazy(() => import('./pages/FeatureMatrixPage'));
const ReferencePage = lazy(() => import('./pages/ReferencePage'));
const WebhookHealthPage = lazy(() => import('./pages/WebhookHealthPage'));
const DiagnosticsPage = lazy(() => import('./pages/DiagnosticsPage'));
const SilentPostActivityPage = lazy(() => import('./pages/SilentPostActivityPage'));
const ReturnPolicyPage = lazy(() => import('./pages/ReturnPolicyPage'));
const CancelPolicyPage = lazy(() => import('./pages/CancelPolicyPage'));
const VasMapPage = lazy(() => import('./pages/VasMapPage'));
const NotFound = lazy(() => import('./pages/NotFound'));
const PaymentResult = lazy(() => import('./pages/PaymentResult'));
const ReceiptMethodsPage = lazy(() => import('./pages/ReceiptMethodsPage'));
const OrderDetails = lazy(() => import('./pages/OrderDetails'));

const queryClient = new QueryClient();

const PageRoutes = () => {
  const { pathname } = useLocation();
  return <RouteBoundary key={pathname}><Suspense fallback={<main className="mx-auto max-w-5xl p-6" role="status">Loading page…</main>}>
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
  </Suspense></RouteBoundary>;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <SiteHeader />
        <PageRoutes />
        <SiteFooter />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
