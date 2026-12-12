import AudienceLanding from "../../components/landing/AudienceLanding";
import type { AudienceLandingContent } from "../../components/landing/AudienceLanding";
import imgInfos from "../../assets/imagemInfos.png";
import { FaThLarge, FaSearch, FaClipboardList, FaRegCalendarAlt, FaWhatsapp } from "react-icons/fa";
import { GiWeightLiftingUp } from "react-icons/gi";

const SIZE = 48;

// Conteúdo baseado na seção "Funcionalidades — Perfil Aluno" da documentação
const content: AudienceLandingContent = {
  profile: "aluno",
  eyebrow: "PARA ALUNOS",
  title: "Sua rotina fitness organizada em um só lugar",
  highlight: "organizada",
  subtitle:
    "Acompanhe os treinos passados pelos seus personais, seus horários, suas mensalidades e a evolução do seu corpo. Tudo de graça.",
  ctaLabel: "Criar conta grátis",
  featuresTitle: "Tudo o que você precisa para evoluir",
  featuresSubtitle: "Ferramentas pensadas para quem treina com um ou mais personais e quer acompanhar o próprio progresso.",
  features: [
    {
      icon: <FaThLarge size={SIZE} />,
      title: "Dashboard",
      text: "Veja o treino do dia e o professor responsável, quanto tempo falta para a próxima aula e quando vence sua próxima mensalidade.",
    },
    {
      icon: <GiWeightLiftingUp size={SIZE} />,
      title: "Meus Treinos",
      text: "Consulte os treinos e as observações de cada personal com quem você treina, e o status da mensalidade de cada um.",
    },
    {
      icon: <FaSearch size={SIZE} />,
      title: "Profissionais",
      text: "Encontre personal trainers por nome ou especialidade, como funcional, musculação e outras, e fale com eles por e-mail ou WhatsApp.",
    },
    {
      icon: <FaClipboardList size={SIZE} />,
      title: "Minha Ficha",
      text: "Registre peso, altura, massa muscular e outras medidas, e acompanhe a sua evolução ao longo do tempo.",
    },
    {
      icon: <FaRegCalendarAlt size={SIZE} />,
      title: "Agenda",
      text: "Visualize na semana todos os treinos marcados pelos seus personais, com local e horário de cada aula.",
    },
    {
      icon: <FaWhatsapp size={SIZE} />,
      title: "Contato direto",
      text: "Precisa desmarcar um treino? Fale com o seu personal pelo WhatsApp com um clique, direto da plataforma.",
    },
  ],
  stepsImage: imgInfos,
  stepsImageAlt: "Ilustração de uma personal trainer e um aluno usando a plataforma",
  steps: [
    { title: "Crie sua conta", text: "Cadastre-se gratuitamente escolhendo o perfil de aluno." },
    { title: "Encontre seu personal", text: "Busque profissionais por especialidade ou vincule-se ao personal com quem você já treina." },
    { title: "Receba seus treinos", text: "Seu personal cadastra os treinos, as orientações e os horários das aulas para você." },
    { title: "Acompanhe sua evolução", text: "Registre suas medidas na ficha e veja o seu progresso a cada semana." },
  ],
  planTitle: "Para alunos, o TechFit é",
  planHighlight: "100% gratuito",
  planText: "Você não paga nada para usar a plataforma. As mensalidades dos treinos são combinadas diretamente com o seu personal.",
  planItems: [
    "Treinos vinculados aos seus personais",
    "Ficha pessoal com suas medidas",
    "Agenda semanal de treinos",
    "Busca de profissionais",
  ],
  finalTitle: "Pronto para dar o próximo passo?",
  finalText: "Crie sua conta gratuita e tenha sua rotina de treinos sempre à mão.",
  otherAudience: { label: "Sou personal trainer", to: "/para-personais" },
};

export default function ForStudents() {
  return <AudienceLanding content={content} />;
}
