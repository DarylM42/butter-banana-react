import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthProvider';
import Layout from './components/Layout/Layout';
import ProtectedRoute from './components/Auth/ProtectedRoute';
import Landing from './components/Landing/Landing';
import SignIn from './components/Auth/SignIn';
import SignUp from './components/Auth/SignUp';
import Home from './components/Home/Home';
import Menu from './components/Menu/Menu';
import Cart from './components/Cart/Cart';
import Contact from './components/Contact/Contact';
import About from './components/About/About';

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Every page shares the Layout (navbar + footer) */}
          <Route element={<Layout />}>
            {/* PUBLIC: anyone can see these */}
            <Route index element={<Landing />} />
            <Route path="menu" element={<Menu />} />
            <Route path="about" element={<About />} />
            <Route path="contact" element={<Contact />} />
            <Route path="signin" element={<SignIn />} />
            <Route path="signup" element={<SignUp />} />

            {/* SIGNED-IN ONLY: add checkout, favourites, orders here later */}
            <Route element={<ProtectedRoute />}>
              <Route path="home" element={<Home />} />
              <Route path="cart" element={<Cart />} />
            </Route>

            {/* Unknown URL → back to the landing page */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}