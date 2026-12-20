import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthProvider';
import { FavoritesProvider } from './context/FavoritesProvider';
import { CartProvider } from './context/CartProvider';
import Layout from './components/Layout/Layout';
import ProtectedRoute from './components/Auth/ProtectedRoute';
import AdminRoute from './components/Auth/AdminRoute';
import ManageMenu from './components/Admin/ManageMenu';
import TreatForm from './components/Admin/TreatForm';
import AboutForm from './components/Admin/AboutForm';
import Landing from './components/Landing/Landing';
import SignIn from './components/Auth/SignIn';
import SignUp from './components/Auth/SignUp';
import Home from './components/Home/Home';
import Menu from './components/Menu/Menu';
import Cart from './components/Cart/Cart';
import Contact from './components/Contact/Contact';
import About from './components/About/About';
import ManageOrders from './components/Admin/ManageOrders';
import ManageMessages from './components/Admin/ManageMessages';
import Favorites from './components/Favorites/Favorites';
import { OrdersProvider } from './context/OrdersProvider';
import Checkout from './components/Checkout/Checkout';
import OrderHistory from './components/Orders/OrderHistory';
import OrderDetails from './components/Orders/OrderDetails';
import { TreatsProvider } from './context/TreatsProvider';

export default function App() {
  return (
    <AuthProvider>
      <TreatsProvider>
        <FavoritesProvider>
          <CartProvider>
            <OrdersProvider>
              <Router>
                <Routes>
                  <Route element={<Layout />}>
                    {/* PUBLIC: anyone can see these */}
                    <Route index element={<Landing />} />
                    <Route path="menu" element={<Menu />} />
                    <Route path="about" element={<About />} />
                    <Route path="cart" element={<Cart />} />
                    <Route path="contact" element={<Contact />} />
                    <Route path="signin" element={<SignIn />} />
                    <Route path="signup" element={<SignUp />} />

                    {/* SIGNED-IN ONLY: order history goes here next */}
                    <Route element={<ProtectedRoute />}>
                      <Route path="home" element={<Home />} />
                      <Route path="favorites" element={<Favorites />} />
                      <Route path="checkout" element={<Checkout />} />
                      <Route path="orders" element={<OrderHistory />} />
                      <Route path="orders/:orderId" element={<OrderDetails />} />
                      {/* ADMIN ONLY */}
                      <Route element={<AdminRoute />}>
                        <Route path="admin" element={<ManageMenu />} />
                        <Route path="admin/treats/new" element={<TreatForm />} />
                        <Route path="admin/treats/:treatId" element={<TreatForm />} />
                        <Route path="admin/about" element={<AboutForm />} />
                        <Route path="admin/orders" element={<ManageOrders />} />
                        <Route path="admin/messages" element={<ManageMessages />} />
                      </Route>
                    </Route>

                    {/* Unknown URL → back to the landing page */}
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Route>
                </Routes>
              </Router>
            </OrdersProvider>
          </CartProvider>
        </FavoritesProvider>
      </TreatsProvider>
    </AuthProvider>
  );
}