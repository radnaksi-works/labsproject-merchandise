import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { BrandStoryPage } from './pages/BrandStoryPage';
import { CatalogPage } from './pages/CatalogPage';
import { HomePage } from './pages/HomePage';
import { InfoPage } from './pages/InfoPage';
import { LookbookPage } from './pages/LookbookPage';
import { SizeGuidePage } from './pages/SizeGuidePage';
import { CartProvider } from './state/cart';
import { OverlayProvider } from './state/overlay';
import { StorefrontProvider } from './state/storefront';

const AdminPage = lazy(() => import('./pages/AdminPage'));

export function App() {
  return (
    <BrowserRouter>
      <StorefrontProvider>
        <CartProvider>
          <OverlayProvider>
            <Routes>
              <Route element={<AppShell />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/katalog" element={<CatalogPage />} />
                <Route path="/size-guide" element={<SizeGuidePage />} />
                <Route path="/brand-story" element={<BrandStoryPage />} />
                <Route path="/lookbook" element={<LookbookPage />} />
                <Route path="/info" element={<InfoPage />} />
                <Route
                  path="/admin"
                  element={
                    <Suspense fallback={null}>
                      <AdminPage />
                    </Suspense>
                  }
                />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Routes>
          </OverlayProvider>
        </CartProvider>
      </StorefrontProvider>
    </BrowserRouter>
  );
}
