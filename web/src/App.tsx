import { Route, Routes } from 'react-router-dom';
import { AppLayout } from './shared/layout/AppLayout';
import { HomePage } from './pages/HomePage';
import { ProductsPage } from './features/products/ProductsPage';

export function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/products" element={<ProductsPage />} />
      </Route>
    </Routes>
  );
}
