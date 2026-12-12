import { useState } from 'react';
import { Link } from 'react-router-dom';
import { TiThMenu } from 'react-icons/ti';
import Menu from './titulo/Menu';
import logo from '../../assets/LogoCompleta.png';
import { useRoles } from '../../hooks/useRoles';
import { profileFromRoleName } from '../../utils/profile';
import type { Role } from '../../types/Role';
import '../../styles/Header.css';

/** Página da landing de cada perfil (ou o login, se o perfil não for reconhecido) */
function roleUrl(role: Role) {
  const perfil = profileFromRoleName(role.name);
  if (perfil === 'aluno') return '/para-alunos';
  if (perfil === 'personal') return '/para-personais';
  return '/login/' + role.id;
}

/**
 * Cabeçalho da landing page: logo, um link por perfil (ALUNO/PERSONAL), contatos e Entrar/Cadastre-se.
 * No mobile os links ficam num menu hambúrguer.
 */
function Header() {
  const [open, setOpen] = useState(false);
  // se /roles falhar, o cabeçalho continua aparecendo, só sem os links de perfil
  const { roles } = useRoles();

  return (
    <header className="header-container">
      <button className="hamburger" onClick={() => setOpen(!open)} aria-label="Abrir menu" aria-expanded={open}>
        <TiThMenu />
      </button>
      <Link to="/">
        <img className="logoMenu" src={logo} alt="TechFit" width="230vw" />
      </Link>

      <ul className={`nav-container ${open ? 'active' : ''}`}>
        <div className="menuLinks">
          {roles.map((role) => (
            <Menu key={role.id} name={role.name.toUpperCase()} url={roleUrl(role)} />
          ))}
          <a className="menuLink" href="/#contatos">CONTATOS</a>
        </div>

        <li className="listItem buttonRegisterItem">
          <div className="header-auth-actions">
            <Link to="/login" className="buttonLogin">Entrar</Link>
            <Link to="/Register" className="buttonRegister">Cadastre-se</Link>
          </div>
        </li>
      </ul>
    </header>
  );
}

export default Header;
