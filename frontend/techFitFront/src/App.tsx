import { Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import PublicOnlyRoute from './components/PublicOnlyRoute';
import AOS from 'aos';
import 'aos/dist/aos.css';
import './styles/App.css';
import logo from './assets/LogoNavigate.png';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import Home from './pages/Home';
import PrivateRoute from './components/PrivateRoute';
import DashboardInit from './pages/DashboardInit';
import Unauthorized from './pages/Unauthorized';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword'; // ajuste o caminho conforme sua estrutura


function App() {
  useEffect(() => {
    const link =
      document.querySelector("link[rel~='icon']") ||
      document.createElement("link");

    link.setAttribute("rel", "icon");
    link.setAttribute("type", "image/png");
    link.setAttribute("href", logo);

    document.head.appendChild(link);

    document.title = "TechFit Front";

    AOS.init({
      duration: 800,
      once: true,
      easing: 'ease-out',
    });
  }, []);

   return (
    <>
    <Routes>

      <Route element={<PublicOnlyRoute />}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/login/:typeParam" element={<LoginPage />} />
        <Route path="/Register" element={<RegisterPage />} />
        <Route path="/Register/:typeParam" element={<RegisterPage />} />

        <Route path="/Unauthorized" element={<Unauthorized />} />
        <Route path="/ForgotPassword" element={<ForgotPassword />} />
        <Route path="/redefinir-senha" element={<ResetPassword />} />
      </Route>



      <Route element={<PrivateRoute />}>
        <Route path="/DashboardInit" element={<DashboardInit />} />
      </Route>
    </Routes>
    </>
  )
}

export default App