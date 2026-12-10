import { Link } from 'react-router-dom';

function RegisterLink() {
  return (
    <>
      <div style={{ width: "75%", margin: "1.5rem auto", textAlign: "center" }}>
        <span>
          Não tem conta?{' '}
          <strong>
            <Link to="/Register" style={{ color: "rgb(219, 131, 0)" }}>
              Cadastre-se?
            </Link>
          </strong>
        </span>
      </div>
    </>
  );
}

export default RegisterLink;