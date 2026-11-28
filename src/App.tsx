import { onAuthStateChanged, type User } from 'firebase/auth';
import { useCallback, useEffect, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { LiveChatWidget } from './components/LiveChatWidget';
import { PackageDetailModal } from './components/PackageDetailModal';
import { PaymentModal } from './components/PaymentModal';
import { auth, ensureUserProfile, logAnalyticsEvent } from './lib/firebase';
import { CalculatorPage } from './pages/CalculatorPage';
import { HomePage } from './pages/HomePage';
import { PortalPage } from './pages/PortalPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { SystemsPage } from './pages/SystemsPage';
import { ToolsPage } from './pages/ToolsPage';
import type { PageRoute, QuotationRecord, SolarPackage } from './types/solar';

const ROUTE_TITLES: Record<PageRoute, string> = {
  home: 'Green Energy Skardu – Solar Systems, Converters & Quotes',
  systems: 'Solar Packages (3kW–20kW) – Green Energy Skardu',
  tools: 'Solar Converters, Inverters & Tools – Green Energy Skardu',
  calculator: 'Electric vs. Solar Bill Calculator – Green Energy Skardu',
  projects: 'Skardu & Gilgit-Baltistan Solar Projects – Green Energy',
  portal: 'Client Portal & Quotations – Green Energy Skardu',
};

export default function App() {
  const [route, setRoute] = useState<PageRoute>('home');
  const [user, setUser] = useState<User | null>(null);
  const [selectedPkg, setSelectedPkg] = useState<SolarPackage | null>(null);
  const [prefilledBill, setPrefilledBill] = useState<number>(32000);

  const [paymentModalState, setPaymentModalState] = useState<{
    open: boolean;
    amountPkr: number;
    title: string;
    quotationId?: string;
  }>({
    open: false,
    amountPkr: 50000,
    title: 'Solar Booking Deposit',
  });

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser && currentUser.emailVerified) {
        void ensureUserProfile(currentUser);
      }
    });
    return () => unsub();
  }, []);

  const navigate = useCallback(
    (nextRoute: PageRoute) => {
      setRoute(nextRoute);
      document.title = ROUTE_TITLES[nextRoute];
      window.scrollTo({ top: 0, behavior: 'smooth' });
      if (user) {
        void logAnalyticsEvent(user, 'page_view', nextRoute);
      }
    },
    [user]
  );

  const scrollToBooking = useCallback(() => {
    if (route !== 'home') {
      setRoute('home');
      document.title = ROUTE_TITLES.home;
      setTimeout(() => {
        document.getElementById('booking-calendar')?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    } else {
      document.getElementById('booking-calendar')?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [route]);

  const handleSimulatePackage = (pkg: SolarPackage) => {
    const estBill = Math.max(15000, Math.round(pkg.monthlyUnitsKwh * 38));
    setPrefilledBill(estBill);
    navigate('calculator');
  };

  const handleStartDepositFromQuotation = (q: QuotationRecord) => {
    setPaymentModalState({
      open: true,
      amountPkr: Math.round(q.estimatedCostPkr * 0.1),
      title: `10% Booking Deposit · ${q.recommendedKw} kWp Solar System`,
      quotationId: q.quotationId,
    });
  };

  const handlePayPackageDeposit = (pkg: SolarPackage) => {
    setPaymentModalState({
      open: true,
      amountPkr: Math.round(pkg.pricePkr * 0.1),
      title: `10% Reservation Deposit · ${pkg.name}`,
    });
  };

  const handlePayEquipmentOrder = (amountPkr: number, summaryTitle: string) => {
    setPaymentModalState({
      open: true,
      amountPkr,
      title: summaryTitle,
    });
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-white text-[#111815]">
        <Header
          currentRoute={route}
          onNavigate={navigate}
          onOpenBooking={scrollToBooking}
        />

        <main className="flex-1">
          {route === 'home' && (
            <HomePage
              user={user}
              onNavigate={navigate}
              onInspectPackage={setSelectedPkg}
              onStartDepositPayment={handleStartDepositFromQuotation}
              onScrollToBooking={scrollToBooking}
            />
          )}

          {route === 'systems' && (
            <SystemsPage
              onSimulatePackage={handleSimulatePackage}
              onBookSurvey={scrollToBooking}
              onPayPackageDeposit={handlePayPackageDeposit}
            />
          )}

          {route === 'tools' && (
            <ToolsPage onPayEquipmentOrder={handlePayEquipmentOrder} />
          )}

          {route === 'calculator' && (
            <CalculatorPage
              user={user}
              initialMonthlyBill={prefilledBill}
              onStartDepositPayment={handleStartDepositFromQuotation}
            />
          )}

          {route === 'projects' && <ProjectsPage onBookSurvey={scrollToBooking} />}

          {route === 'portal' && (
            <PortalPage
              user={user}
              onStartDepositPayment={handleStartDepositFromQuotation}
            />
          )}
        </main>

        <Footer onNavigate={navigate} />

        <LiveChatWidget user={user} />

        <PackageDetailModal
          pkg={selectedPkg}
          onClose={() => setSelectedPkg(null)}
          onCalculateSystem={handleSimulatePackage}
          onBookSurvey={scrollToBooking}
        />

        <PaymentModal
          open={paymentModalState.open}
          user={user}
          amountPkr={paymentModalState.amountPkr}
          title={paymentModalState.title}
          quotationId={paymentModalState.quotationId}
          onClose={() => setPaymentModalState((s) => ({ ...s, open: false }))}
        />
      </div>
    </ErrorBoundary>
  );
}
