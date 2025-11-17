import { useState, useEffect } from 'react';
import '@/App.css';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import Login from '@/pages/Login';
import Dashboard from '@/pages/Dashboard';
import Materials from '@/pages/Materials';
import MaterialForm from '@/pages/MaterialForm';
import MaterialDetail from '@/pages/MaterialDetail';
import Vendors from '@/pages/Vendors';
import VendorForm from '@/pages/VendorForm';
import VendorDetail from '@/pages/VendorDetail';
import PurchaseOrders from '@/pages/PurchaseOrders';
import PurchaseOrderForm from '@/pages/PurchaseOrderForm';
import PurchaseOrderDetail from '@/pages/PurchaseOrderDetail';
import GoodsReceipts from '@/pages/GoodsReceipts';
import GoodsReceiptForm from '@/pages/GoodsReceiptForm';
import { Toaster } from '@/components/ui/sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Setup axios defaults
axios.defaults.baseURL = API;

// Axios interceptor to add token
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setIsAuthenticated(true);
    }
    setLoading(false);
  }, []);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={!isAuthenticated ? <Login setIsAuthenticated={setIsAuthenticated} /> : <Navigate to="/" />} />
          <Route path="/" element={isAuthenticated ? <Dashboard /> : <Navigate to="/login" />} />
          <Route path="/materials" element={isAuthenticated ? <Materials /> : <Navigate to="/login" />} />
          <Route path="/materials/create" element={isAuthenticated ? <MaterialForm /> : <Navigate to="/login" />} />
          <Route path="/materials/:id" element={isAuthenticated ? <MaterialDetail /> : <Navigate to="/login" />} />
          <Route path="/materials/:id/edit" element={isAuthenticated ? <MaterialForm /> : <Navigate to="/login" />} />
          <Route path="/vendors" element={isAuthenticated ? <Vendors /> : <Navigate to="/login" />} />
          <Route path="/vendors/create" element={isAuthenticated ? <VendorForm /> : <Navigate to="/login" />} />
          <Route path="/vendors/:id" element={isAuthenticated ? <VendorDetail /> : <Navigate to="/login" />} />
          <Route path="/vendors/:id/edit" element={isAuthenticated ? <VendorForm /> : <Navigate to="/login" />} />
          <Route path="/purchase-orders" element={isAuthenticated ? <PurchaseOrders /> : <Navigate to="/login" />} />
          <Route path="/purchase-orders/create" element={isAuthenticated ? <PurchaseOrderForm /> : <Navigate to="/login" />} />
          <Route path="/purchase-orders/:id" element={isAuthenticated ? <PurchaseOrderDetail /> : <Navigate to="/login" />} />
          <Route path="/goods-receipts" element={isAuthenticated ? <GoodsReceipts /> : <Navigate to="/login" />} />
          <Route path="/goods-receipts/create" element={isAuthenticated ? <GoodsReceiptForm /> : <Navigate to="/login" />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-center" richColors closeButton />
    </div>
  );
}

export default App;
