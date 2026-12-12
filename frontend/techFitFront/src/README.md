# Estrutura do front-end (src/)

```
pages/
  public/     Páginas abertas: landing (Home, Para Alunos, Para Personais), login, cadastro, senha
  personal/   Área do Personal Trainer (Dashboard, Meus Alunos, Pagamentos, Agenda, Configurações)
  student/    Área do Aluno (Dashboard, Meus Treinos, Profissionais, Minha Ficha, Agenda)
components/
  ui/         Componentes reutilizáveis das páginas internas (Panel, Avatar, Badge, Pagination...)
  layout/     InternalLayout: Sidebar + Topbar + conteúdo de todas as páginas logadas
  routes/     Proteção de rotas: PrivateRoute (logado), PublicOnlyRoute (visitante), RoleRoute (perfil)
  header/     Cabeçalhos: landing (Header), login/cadastro (HeaderForms), Sidebar e Topbar
  body/       Seções da landing page (Home)
  landing/    Template das páginas "Para Alunos" e "Para Personais"
  dashboard/  Widgets do dashboard do personal (gráfico, compromissos, status)
hooks/        Lógica reutilizável (sessão, perfis, paginação, avisos temporários...)
utils/        Funções puras (formatação, datas, perfil, WhatsApp)
services/     Comunicação com a API (apiGet/apiPost, token)
types/        Tipos compartilhados
data/         Dados de exemplo (mocks) — trocar pela API quando os endpoints existirem
styles/       CSS por área; InternalPages.css tem o visual compartilhado das páginas internas
```

## Convenções

- **Nova página interna:** crie em `pages/personal` ou `pages/student` e registre a rota no `App.tsx`
  dentro do `RoleRoute` do perfil. Sidebar e Topbar já vêm do `InternalLayout`.
- **Usuário logado:** `useAuthUser()`. **Perfil:** `getProfile(user)` (regra única em `utils/profile.ts`).
- **Antes de criar markup novo**, veja se já existe em `components/ui` (card = `Panel`, status = `Badge`,
  menu "⋮" = `ActionsMenu`, busca = `SearchInput`, filtros = `FilterPills`, WhatsApp = `WhatsAppButton`).
- **Listas:** tabela no desktop (`d-none d-lg-block`) e cards no mobile (`d-lg-none`); paginação com `usePagination`.
- **Avisos que somem sozinhos** (ModalWarning): `useTimedFlash(ms, onHide?)`.
- **Erros da API:** tipo `ApiErrorResponse` (`types/Api.ts`).
- O `App.css` deixa todo `<button>` laranja; componentes novos sobrescrevem `background`/`transform` no próprio CSS.
- Dados `TODO` marcados nos arquivos indicam o que ainda depende de endpoint no backend.
