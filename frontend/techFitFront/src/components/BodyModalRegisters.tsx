import { type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { FaUserGraduate, FaChalkboardTeacher } from 'react-icons/fa';
import CardModal from './CardModal'

function BodyModalRegisters(): ReactNode {
  return (
    <>
      <p className='fs-6 text card-subtitle mb-2 text-muted text-center'>Selecione seu perfil para continuar</p>
      <div className="bodyModalRegister container-fluid">
        <div className="cards-container">
          <CardModal
            cardTypeStyle="card-black"
            icon={<FaUserGraduate size={30} />}
            hrefUrl="/Register/1"
            titleCard="Sou Aluno"
            description="Quero aprender e alcançar meus objetivos"
          />
          <CardModal
            cardTypeStyle="card-orange"
            icon={<FaChalkboardTeacher size={30} />}
            hrefUrl="/Register/2"
            titleCard="Sou Professor"
            description="Quero ensinar e transformar vidas"
          />
        </div>
      </div>

      <div className="modal-login-shortcut">
        <span className="fs-6 text text-muted">Já possui conta? </span>
        <Link to="/login" className="modal-login-link" data-bs-dismiss="modal">
          Entrar
        </Link>
      </div>
    </>
  );
}

export default BodyModalRegisters;