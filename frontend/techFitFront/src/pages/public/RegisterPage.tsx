// Tela de cadastro: escolha do perfil (aluno/personal), dados pessoais e senha.
import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom'

import { FaRegCheckCircle } from "react-icons/fa";
import '../../styles/LoginPage.css'
import HeaderForms from '../../components/header/HeaderForms';
import LogoCompleta from '../../assets/LogoCompleta.png';
import InputForm from '../../components/InputForm';
import Button from '../../components/Button';
import DivisorForm from '../../components/DivisorForm';
import ModalWarning from '../../components/ModalWarning';

import { apiPost } from '../../services/api';
import { useRoles } from '../../hooks/useRoles';
import { useTimedFlash } from '../../hooks/useTimedFlash';
import type { ApiErrorResponse } from '../../types/Api';

import TitlePageForm from '../../components/TitlePageForm';
import { maskCellPhone } from '../../utils/format';

interface FormData {
  name: string;
  email: string;
  cell_phone: string;
  password: string;
  password_confirmation: string;
}


function RegisterPage() {
  const { typeParam } = useParams()
  const navigate = useNavigate();

  const { roles, loading, error } = useRoles();

  const [selectedRoleId, setSelectedRoleId] = useState<number | null>(null);

  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    cell_phone: '',
    password: '',
    password_confirmation: '',
  });

  const [formErrors, setFormErrors] = useState<Record<string, string[]>>({});
  const [submitting, setSubmitting] = useState(false);
  // aviso de sucesso por 5s; ao sumir, leva para o login (do mesmo perfil, se houver)
  const sucesso = useTimedFlash(5000, () => navigate(typeParam ? `/login/${typeParam}` : '/login'));

  const roleAluno = typeParam
  ? roles.find(role => role.id === Number(typeParam))
  : (roles.find(role => role.id === selectedRoleId) ?? roles[0]);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;

    if (name === 'cell_phone') {
      setFormData(prev => ({ ...prev, cell_phone: maskCellPhone(value) }));
      return;
    }

    setFormData(prev => ({ ...prev, [name]: value }));
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        password_confirmation: formData.password_confirmation,
        cell_phone: formData.cell_phone.replace(/\D/g, ''),
        role_id: roleAluno?.id,
      };

      await apiPost('/register', payload);
      sucesso.show();
    } catch (err) {
      const apiError = err as ApiErrorResponse;
      setFormErrors(apiError.errors || {});
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <p>Carregando...</p>;
  if (error) return <p>Erro ao carregar: {error}</p>;
  if (!roleAluno) return <p>Role não encontrada.</p>;


  const textRoleAluno = roleAluno.name.toUpperCase();

  return (
    <>


      {sucesso.visible && (
        <ModalWarning icon={<FaRegCheckCircle style={{ fontSize: "5rem", color: "#db8300" }} />} fadeOut={sucesso.fadeOut} titleModal={"Cadastro Realizado com sucesso"} subTitle={"Você será redirecionado para página de login em 5 segundos"} />
      )}

      <div data-aos="fade-up" data-aos-delay="200">

        <div style={{padding: "2rem 0"}}>

          <div className="boxRegister">
              <HeaderForms
                classNameTextHeader="header-container header-container-login mb-4 border-bottom"
                imgLogo={LogoCompleta}
                widthImg={200}
              />

              <TitlePageForm titleForm="CADASTRO DE " typeParam={textRoleAluno} subtitleForm="Crie sua conta para começar" />

              <div className="inputsDivRegister" >
                <form onSubmit={handleSubmit}>

                  {!typeParam && (
                    <div className="mb-3">
                      <label htmlFor="role" className="form-label">Eu sou</label>
                      <select
                        id="role"
                        className="form-select"
                        value={roleAluno.id}
                        onChange={(e) => setSelectedRoleId(Number(e.target.value))}
                      >
                        {roles.map((r) => (
                          <option key={r.id} value={r.id}>{r.name}</option>
                        ))}
                      </select>
                    </div>
                  )}


                  {formErrors.name && <span className="text-danger m-2"> - {formErrors.name[0]}</span>}
                  <InputForm name="name" valueInput={formData.name} onChange={handleChange} requiredValue={true} labelTitle="Nome Completo *" typeInput="text" placeholderInput="Digite seu nome completo" idInput="nameRegister"/>

                  {formErrors.email && <span className="text-danger m-2"> - {formErrors.email[0]}</span>}
                  <InputForm name="email" valueInput={formData.email} onChange={handleChange} requiredValue={true} labelTitle="E-mail *" typeInput="email" placeholderInput="Digite seu E-mail" idInput="emailRegister"/>

                  {formErrors.cell_phone && <span className="text-danger m-2"> - {formErrors.cell_phone[0]}</span>}
                  <InputForm minlengthInput={14} maxlengthInput={14} requiredValue={false} valueInput={formData.cell_phone} onChange={handleChange} labelTitle="Celular" typeInput="text" placeholderInput="Digite seu celular. EX: 21900000000" idInput="cell_phone"/>

                  {formErrors.password && <span className="text-danger m-2"> - {formErrors.password[0]}</span>}
                  <InputForm name="password" valueInput={formData.password} onChange={handleChange} requiredValue={true} labelTitle="Senha *" typeInput="password" placeholderInput="Digite sua senha" idInput="passwordRegister"/>

                  <InputForm name="password_confirmation" valueInput={formData.password_confirmation} onChange={handleChange} requiredValue={true} labelTitle="Confirme Senha *" typeInput="password" placeholderInput="Confirme sua senha" idInput="confirmPasswordRegister"/>

                  <Button typeButton="submit" classNameText="buttonRegisterPage" title={submitting ? 'Cadastrando...' : 'Cadastrar'} />
                </form>

                <DivisorForm/>
                <div className='text-center mb-3'>
                  <span>Já tem conta? <a href="/login" >Entre aqui</a></span>
                </div>

              </div>

          </div>

        </div>

      </div>

    </>
  )
}

export default RegisterPage;