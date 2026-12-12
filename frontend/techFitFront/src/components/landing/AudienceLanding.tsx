import { useEffect } from "react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import Header from "../header/Header";
import Footer from "../body/Footer";
import TitleSmall from "../body/TitleSmall";
import { ScrollToTop } from "../ScrollToTop";
import { useRoles } from "../../hooks/useRoles";
import { profileFromRoleName } from "../../utils/profile";
import type { Profile } from "../../utils/profile";
import { FaCheckCircle, FaArrowRight } from "react-icons/fa";
import "../../styles/body/FirstSession.css";
import "../../styles/AudienceLanding.css";

export interface LandingFeature {
  icon: ReactNode;
  title: string;
  text: string;
}

export interface LandingStep {
  title: string;
  text: string;
}

export interface AudienceLandingContent {
  profile: Profile;
  eyebrow: string;
  /** título do hero: a parte em `highlight` fica laranja */
  title: string;
  highlight: string;
  subtitle: string;
  ctaLabel: string;
  featuresTitle: string;
  featuresSubtitle: string;
  features: LandingFeature[];
  stepsImage: string;
  stepsImageAlt: string;
  steps: LandingStep[];
  planTitle: string;
  planHighlight: string;
  planText: string;
  planItems: string[];
  finalTitle: string;
  finalText: string;
  /** link para a página do outro público */
  otherAudience: { label: string; to: string };
}

/**
 * Página da landing voltada a um público (aluno ou personal).
 * Segue o padrão visual da Home: hero escuro com foto, cards escuros, seção preta e rodapé.
 */
export default function AudienceLanding({ content }: { content: AudienceLandingContent }) {
  const { roles } = useRoles();

  // a página é aberta pelo menu: começa sempre do topo
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // abre o cadastro já com o perfil certo selecionado (sem a lista de roles, abre com o seletor)
  const role = roles.find((r) => profileFromRoleName(r.name) === content.profile);
  const registerPath = role ? `/Register/${role.id}` : "/Register";

  const [antes, depois] = content.title.split(content.highlight);

  return (
    <>
      <Header />

      <div className="containerGeral">
        {/* Hero */}
        <section className="backgroundFirstSession lp-hero" data-aos="fade-up" data-aos-delay="200">
          <div className="containerFirst containers">
            <TitleSmall titleText={content.eyebrow} />
            <h1 className="TitleSubText">
              {antes}
              <span className="tecFitName">{content.highlight}</span>
              {depois}
            </h1>
            <p className="lp-hero__subtitle">{content.subtitle}</p>
            <div className="lp-hero__actions">
              <Link to={registerPath} className="lp-btn lp-btn--primary">
                {content.ctaLabel} <FaArrowRight />
              </Link>
              <Link to="/login" className="lp-btn lp-btn--ghost">
                Já tenho conta
              </Link>
            </div>
          </div>
        </section>

        {/* Funcionalidades */}
        <section className="lp-section" data-aos="fade-up" data-aos-delay="200">
          <div className="containers">
            <div className="lp-section__head">
              <h3 className="lp-eyebrow">FUNCIONALIDADES</h3>
              <h2 className="lp-title">{content.featuresTitle}</h2>
              <p className="lp-text">{content.featuresSubtitle}</p>
            </div>
            <div className="row g-4">
              {content.features.map((f) => (
                <div key={f.title} className="col-12 col-md-6 col-xl-4">
                  <div className="lp-feature">
                    <span className="lp-feature__icon">{f.icon}</span>
                    <h3 className="lp-feature__title">{f.title}</h3>
                    <hr />
                    <p className="lp-feature__text">{f.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Como funciona */}
        <section className="lp-dark" data-aos="fade-up" data-aos-delay="200">
          <div className="containers">
            <div className="row g-5 align-items-center">
              <div className="col-12 col-lg-5 text-center">
                <img className="lp-dark__img" src={content.stepsImage} alt={content.stepsImageAlt} />
              </div>
              <div className="col-12 col-lg-7">
                <h3 className="lp-eyebrow">COMO FUNCIONA</h3>
                <h2 className="lp-title lp-title--light">
                  Comece em <span className="tecFitName">poucos passos</span>
                </h2>
                <ol className="lp-steps">
                  {content.steps.map((s, i) => (
                    <li key={s.title} className="lp-step">
                      <span className="lp-step__num">{i + 1}</span>
                      <div>
                        <h4 className="lp-step__title">{s.title}</h4>
                        <p className="lp-step__text">{s.text}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </section>

        {/* Plano / modelo de acesso */}
        <section className="lp-section" data-aos="fade-up" data-aos-delay="200">
          <div className="containers">
            <div className="lp-plan">
              <div className="lp-plan__info">
                <h3 className="lp-eyebrow">PLANO</h3>
                <h2 className="lp-title">
                  {content.planTitle} <span className="tecFitName">{content.planHighlight}</span>
                </h2>
                <p className="lp-text mb-0">{content.planText}</p>
              </div>
              <ul className="lp-plan__list">
                {content.planItems.map((item) => (
                  <li key={item}>
                    <FaCheckCircle /> {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Chamada final */}
        <section className="backgroundFirstSession lp-final" data-aos="fade-up" data-aos-delay="200">
          <div className="containers lp-final__inner">
            <h2 className="lp-title lp-title--light">{content.finalTitle}</h2>
            <p className="lp-hero__subtitle">{content.finalText}</p>
            <div className="lp-hero__actions">
              <Link to={registerPath} className="lp-btn lp-btn--primary">
                {content.ctaLabel} <FaArrowRight />
              </Link>
              <Link to={content.otherAudience.to} className="lp-btn lp-btn--ghost">
                {content.otherAudience.label}
              </Link>
            </div>
          </div>
        </section>

        <Footer />
        <ScrollToTop />
      </div>
    </>
  );
}
