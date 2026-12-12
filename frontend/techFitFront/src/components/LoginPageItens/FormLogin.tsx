import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../Button';
import InputForm from '../InputForm';
import ModalWarning from '../ModalWarning';
import { MdBlock } from "react-icons/md";

import { apiPost, setToken } from '../../services/api';
import { useTimedFlash } from '../../hooks/useTimedFlash';
import { homePath, profileFromRoleName } from '../../utils/profile';
import type { ApiErrorResponse } from '../../types/Api';

interface LoginFormData {
  email: string;
  password: string;
}

interface LoginResponse {
  user: {
    id: number;
    name: string;
    email: string;
    role: { id: number; name: string };
  };
  token: string;
}


/** Formulário de login (e-mail + senha). Em caso de sucesso salva o token e redireciona conforme o perfil. */
function FormLogin() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState<LoginFormData>({
    email: '',
    password: '',
  });
  const [formErrors, setFormErrors] = useState<Record<string, string[]>>({});
  const [submitting, setSubmitting] = useState(false);
  // aviso de "erro ao realizar login" que some sozinho depois de 3s
  const erroLogin = useTimedFlash(3000);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setFormErrors({});

    try {
      const response = await apiPost<LoginResponse>('/login', formData);
      setToken(response.token);
      // cada perfil tem sua página inicial (personal -> dashboard do personal, aluno -> área do aluno)
      navigate(homePath(profileFromRoleName(response.user.role?.name)));
    } catch (err) {
      const apiError = err as ApiErrorResponse;
      setFormErrors(apiError.errors || {});
      if (apiError.errors?.email) {
        erroLogin.show();
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="inputsDiv">

        {erroLogin.visible && (
          <ModalWarning
            icon={<MdBlock style={{ fontSize: "5rem", color: "#db8300" }} />}
            fadeOut={erroLogin.fadeOut}
            titleModal={"Erro ao Realizar login!"}
            subTitle={formErrors.email?.[0] || "Verifique seu e-mail e senha e tente novamente"}
          />
        )}

        <InputForm
          name="email"
          valueInput={formData.email}
          onChange={handleChange}
          requiredValue={true}
          labelTitle="E-mail"
          typeInput="email"
          placeholderInput="Digite seu E-mail"
          idInput="emailLogin"
        />

        {formErrors.password && <span className="text-danger m-2"> - {formErrors.password[0]}</span>}
        <InputForm
          name="password"
          valueInput={formData.password}
          onChange={handleChange}
          requiredValue={true}
          labelTitle="Senha"
          typeInput="password"
          placeholderInput="Digite sua senha"
          idInput="passwordLogin"
        />

        {/* <a href="#">Esqueceu sua senha?</a> */}
          <button 
            type="button" 
            className="forgot-password-link" 
            onClick={() => navigate('/ForgotPassword')}
          >
          Esqueci minha senha
        </button>
      </div>

      <div className="fieldButtonEnter">
        <Button
          typeButton="submit"
          classNameText="buttonEnterLogin"
          title={submitting ? 'Entrando...' : 'Entrar'}
        />
      </div>
    </form>
  );
}

export default FormLogin;