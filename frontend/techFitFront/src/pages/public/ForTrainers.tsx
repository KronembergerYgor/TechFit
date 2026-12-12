import AudienceLanding from "../../components/landing/AudienceLanding";
import type { AudienceLandingContent } from "../../components/landing/AudienceLanding";
import imgSobreNos from "../../assets/ImgSobreNos.png";
import { FaThLarge, FaUserFriends, FaDollarSign, FaRegCalendarAlt, FaWhatsapp, FaCog } from "react-icons/fa";

const SIZE = 48;

// Conteúdo baseado na seção "Funcionalidades — Perfil Personal Trainer" da documentação
const content: AudienceLandingContent = {
  profile: "personal",
  eyebrow: "PARA PERSONAL TRAINERS",
  title: "Gerencie seu negócio fitness com profissionalismo",
  highlight: "profissionalismo",
  subtitle:
    "Alunos, treinos, alimentação, agenda e mensalidades organizados em uma única plataforma, para você focar no que faz de melhor: treinar.",
  ctaLabel: "Quero ser TechFit",
  featuresTitle: "Ferramentas para organizar sua rotina",
  featuresSubtitle: "Tudo o que um personal trainer precisa para administrar a carteira de alunos sem planilhas.",
  features: [
    {
      icon: <FaThLarge size={SIZE} />,
      title: "Dashboard",
      text: "Acompanhe seus ganhos mensais em gráfico, os próximos compromissos e quantos alunos estão com o pagamento em dia ou em atraso.",
    },
    {
      icon: <FaUserFriends size={SIZE} />,
      title: "Meus Alunos",
      text: "Cadastre alunos, monte e bloqueie séries de exercícios e planos de alimentação, consulte o histórico de aulas e faça anotações individuais.",
    },
    {
      icon: <FaDollarSign size={SIZE} />,
      title: "Controle de Pagamento",
      text: "Defina a mensalidade de cada aluno ou um valor padrão, aplique descontos pontuais e veja rapidamente quem está inadimplente.",
    },
    {
      icon: <FaRegCalendarAlt size={SIZE} />,
      title: "Agenda",
      text: "Visualize a semana com os horários disponíveis, marque e desmarque aulas, trave dias e horários, e registre o local de cada aula.",
    },
    {
      icon: <FaWhatsapp size={SIZE} />,
      title: "WhatsApp integrado",
      text: "Fale com qualquer aluno em um clique e envie lembretes de pagamento aos inadimplentes direto da plataforma.",
    },
    {
      icon: <FaCog size={SIZE} />,
      title: "Configurações",
      text: "Mantenha seus dados atualizados e acompanhe o vencimento da sua assinatura do TechFit.",
    },
  ],
  stepsImage: imgSobreNos,
  stepsImageAlt: "Ilustração do ecossistema TechFit com treinos, agenda, saúde e comunicação",
  steps: [
    { title: "Crie sua conta", text: "Cadastre-se escolhendo o perfil de personal trainer." },
    { title: "Ative sua assinatura", text: "Com a assinatura mensal em dia, você tem acesso a todas as ferramentas da plataforma." },
    { title: "Cadastre seus alunos", text: "Adicione os alunos que já estão na plataforma e defina a mensalidade de cada um." },
    { title: "Organize sua rotina", text: "Monte treinos e dietas, preencha sua agenda e acompanhe os pagamentos em um só lugar." },
  ],
  planTitle: "Assinatura",
  planHighlight: "mensal",
  planText:
    "O acesso de personal trainers é feito por uma assinatura mensal. Com ela em dia, todas as funcionalidades ficam liberadas.",
  planItems: [
    "Gestão completa da carteira de alunos",
    "Treinos e planos de alimentação",
    "Agenda e controle de mensalidades",
    "Atalhos para WhatsApp dos alunos",
  ],
  finalTitle: "Leve sua consultoria para o próximo nível",
  finalText: "Crie sua conta e comece a organizar seus alunos, sua agenda e suas finanças hoje mesmo.",
  otherAudience: { label: "Sou aluno", to: "/para-alunos" },
};

export default function ForTrainers() {
  return <AudienceLanding content={content} />;
}
