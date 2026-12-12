import { Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import PublicOnlyRoute from './components/routes/PublicOnlyRoute';
import AOS from 'aos';
import 'aos/dist/aos.css';
import './styles/App.css';
import logo from './assets/LogoNavigate.png';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';
import Home from './pages/public/Home';
import ForStudents from './pages/public/ForStudents';
import ForTrainers from './pages/public/ForTrainers';
import PrivateRoute from './components/routes/PrivateRoute';
import DashboardInit from './pages/personal/DashboardInit';
import MyStudents from './pages/personal/MyStudents';
import InternalLayout from './components/layout/InternalLayout';
import PaymentControl from './pages/personal/PaymentControl';
import Schedule from './pages/personal/Schedule';
import Settings from './pages/personal/Settings';
import StudentDashboard from './pages/student/StudentDashboard';
import MyWorkouts from './pages/student/MyWorkouts';
import Professionals from './pages/student/Professionals';
import MyRecord from './pages/student/MyRecord';
import StudentSchedule from './pages/student/StudentSchedule';
import StudentSettings from './pages/student/StudentSettings';
import Messages from './pages/shared/Messages';
import RoleRoute from './components/routes/RoleRoute';
import Unauthorized from './pages/public/Unauthorized';
import ForgotPassword from './pages/public/ForgotPassword';
import ResetPassword from './pages/public/ResetPassword'; // ajuste o caminho conforme sua estrutura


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
        <Route path="/para-alunos" element={<ForStudents />} />
        <Route path="/para-personais" element={<ForTrainers />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/login/:typeParam" element={<LoginPage />} />
        <Route path="/Register" element={<RegisterPage />} />
        <Route path="/Register/:typeParam" element={<RegisterPage />} />

        <Route path="/Unauthorized" element={<Unauthorized />} />
        <Route path="/ForgotPassword" element={<ForgotPassword />} />
        <Route path="/redefinir-senha" element={<ResetPassword />} />
      </Route>



      <Route element={<PrivateRoute />}>
        <Route element={<InternalLayout />}>
          {/* Área do Personal Trainer */}
          <Route element={<RoleRoute allow="personal" />}>
            <Route path="/DashboardInit" element={<DashboardInit />} />
            <Route path="/alunos" element={<MyStudents />} />
            <Route path="/pagamentos" element={<PaymentControl />} />
            <Route path="/agenda" element={<Schedule />} />
            <Route path="/configuracoes" element={<Settings />} />
            <Route path="/mensagens" element={<Messages />} />
          </Route>

          {/* Área do Aluno */}
          <Route element={<RoleRoute allow="aluno" />}>
            <Route path="/aluno/dashboard" element={<StudentDashboard />} />
            <Route path="/aluno/treinos" element={<MyWorkouts />} />
            <Route path="/aluno/profissionais" element={<Professionals />} />
            <Route path="/aluno/ficha" element={<MyRecord />} />
            <Route path="/aluno/agenda" element={<StudentSchedule />} />
            <Route path="/aluno/configuracoes" element={<StudentSettings />} />
            <Route path="/aluno/mensagens" element={<Messages />} />
          </Route>
        </Route>
      </Route>
    </Routes>
    </>
  )
}

export default App