# API TechFit

Base: `/api`. Autenticação por token Sanctum (`Authorization: Bearer <token>`, obtido em `POST /login`).
Rotas protegidas exigem conta ativa (`active`) e, por área, o perfil certo (`role:aluno` / `role:personal`).
Erros de validação: `422` com `{ message, errors: { campo: ["mensagem"] } }`. Recurso de outro usuário: `404`.
Dias da semana: `0` = segunda … `6` = domingo. Horários: `"HH:MM"`. Datas: `"AAAA-MM-DD"`.

## Públicas
| Método | Rota | Descrição |
|---|---|---|
| GET | `/roles` | Perfis (Aluno, Personal) |
| POST | `/register` | Cadastro |
| POST | `/login` | Login → `{ user, token }` |
| POST | `/ForgotPassword`, `/ResetPassword`, `/validate-reset-token` | Recuperação de senha |

## Conta (qualquer perfil logado)
| Método | Rota | Descrição |
|---|---|---|
| GET | `/me` | Usuário logado (com `role` e `avatar_url`) |
| POST | `/logout` | Encerra o token atual |
| GET / PUT | `/profile` | Ver/editar `name`, `email`, `cell_phone` (aceita máscara) |
| PUT | `/profile/password` | `current_password`, `password`, `password_confirmation` (desconecta outros dispositivos) |
| POST / DELETE | `/profile/photo` | Enviar (multipart, campo `photo`, até 2 MB) / remover foto |
| DELETE | `/profile` | Excluir a conta (`password` para confirmar) |

## Chat (aluno ↔ personal, qualquer perfil)
Só entre quem tem **vínculo ativo**. Histórico e envio por REST; mensagens novas chegam pelo WebSocket (Laravel Reverb).

| Método | Rota | Descrição |
|---|---|---|
| GET | `/chat/conversations` | Conversas (outro participante, última mensagem, `unread_count`) |
| GET | `/chat/contacts` | Com quem dá para conversar (vínculos ativos) e `conversation_id` se já existir |
| POST | `/chat/conversations` | Abre/reaproveita conversa: `participant_id` (403 sem vínculo ativo) |
| GET | `/chat/conversations/{id}/messages?before_id=` | Últimas 30 mensagens em ordem cronológica + `has_more` |
| POST | `/chat/conversations/{id}/messages` | Envia: `body` (até 2000 caracteres) |
| POST | `/chat/conversations/{id}/read` | Marca como lidas as recebidas |
| GET | `/chat/unread-count` | Total de não lidas |

**WebSocket** — autorização dos canais privados em `POST /api/broadcasting/auth` (token Sanctum):
| Canal | Quem entra | Eventos |
|---|---|---|
| `private-conversation.{id}` | os dois participantes, com vínculo ativo | `message.sent` (mensagem), `messages.read` (`reader_id`, `read_at`) |
| `private-user.{id}` | o próprio usuário | `message.sent` (para atualizar a lista e o contador) |

Se o servidor WebSocket estiver fora do ar, a mensagem é salva normalmente (só não chega em tempo real; o erro vai para o log).

## Aluno (`/student`)
| Método | Rota | Descrição |
|---|---|---|
| GET | `/student/dashboard` | `today_workout` (personal tem prioridade sobre o próprio), `next_lesson`, `fees`, `overdue_count` |
| GET | `/student/trainers` | Personais com vínculo ativo: contato, mensalidade (status), observações e treinos liberados |
| GET | `/student/own-workouts` | Treinos próprios da semana |
| PUT / DELETE | `/student/own-workouts/{dia}` | Criar/atualizar (201/200) ou excluir o treino próprio do dia (`name`, `focus`, `exercises[]`) |
| GET | `/student/schedule` | Aulas semanais marcadas pelos personais |
| GET | `/student/diet-plans` | Planos de alimentação liberados |
| GET / POST | `/student/measurements` | Minha Ficha: listar / cadastrar medida |
| PUT / DELETE | `/student/measurements/{id}` | Editar / excluir medida |
| GET | `/student/professionals?search=&specialty=&page=` | Busca de personais ativos (paginada) |
| GET | `/student/professionals/specialties` | Especialidades para os filtros |

Exercício: `{ name, sets, reps, load?, rest?, notes? }` (a lista enviada substitui a anterior, na ordem).

## Personal (`/trainer`)
| Método | Rota | Descrição |
|---|---|---|
| GET | `/trainer/dashboard` | Alunos ativos, receita do mês (+ variação), aulas na semana, gráfico de 6 meses, próximas aulas, status de pagamentos |
| GET / PUT | `/trainer/profile` | CREF, cidade, bio, `show_whatsapp`, `default_monthly_fee`, `specialties[]`; assinatura TechFit (só leitura) |
| GET | `/trainer/students?search=&status=active\|inactive\|all` | Meus Alunos (paginado) + `summary` |
| POST | `/trainer/students` | Vincular aluno já cadastrado: `email`, `monthly_fee?` (padrão do personal), `next_due_date?`, `notes?` |
| POST | `/trainer/students/apply-default-fee` | Aplicar a mensalidade padrão a todos os ativos |
| GET / PUT / DELETE | `/trainer/students/{id}` | Detalhe (treinos, dietas, pagamentos) / editar (`monthly_fee`, `next_due_date`, `notes`, `active`) / remover (libera a agenda) |
| GET / POST | `/trainer/students/{id}/workouts` | Treinos do aluno / prescrever (`name`, `focus`, `weekdays[]`, `is_blocked`, `exercises[]`) |
| PUT / DELETE | `/trainer/workouts/{id}` | Editar / excluir treino |
| PATCH | `/trainer/workouts/{id}/block` | `is_blocked: true\|false` |
| GET / POST | `/trainer/students/{id}/diet-plans` | Dietas / criar (`title`, `guidelines`, `meals[{name, time?, items}]`, `is_blocked`) |
| PUT / DELETE | `/trainer/diet-plans/{id}` | Editar / excluir dieta |
| PATCH | `/trainer/diet-plans/{id}/block` | `is_blocked: true\|false` |
| GET | `/trainer/payments?status=up_to_date\|overdue&search=` | Controle de Pagamento + `summary` (receita, em dia, inadimplentes, a receber) |
| GET / POST | `/trainer/students/{id}/payments` | Histórico / registrar pagamento (`discount?`, `amount?`, `paid_at?`, `notes?`) — avança o vencimento 1 mês |
| DELETE | `/trainer/payments/{id}` | Desfazer o último pagamento registrado |
| GET | `/trainer/schedule` | Aulas da semana + horários travados |
| POST / PUT / DELETE | `/trainer/lessons`, `/trainer/lessons/{id}` | Marcar / editar / desmarcar aula (`student_id`, `weekday`, `start_time`, `duration_minutes`, `title`, `location_name`, `location_address?`) — recusa conflito de horário |
| POST | `/trainer/lessons/{id}/records` | Registrar aula numa data: `date`, `status` (`done`, `missed`, `cancelled`), `notes?` |
| GET | `/trainer/students/{id}/lessons/history` | Histórico de aulas do aluno + `summary` |
| POST / DELETE | `/trainer/schedule-blocks`, `/trainer/schedule-blocks/{id}` | Travar (`weekday`, `start_time`, `end_time`, `reason?`) / liberar horário |

## Regras importantes
- **Pagamentos não passam pelo portal**: o personal registra manualmente; o status (em dia/inadimplente) vem do `next_due_date`.
- O personal só acessa alunos com vínculo; treinos/dietas/aulas novos exigem vínculo **ativo**.
- Treinos e dietas bloqueados não aparecem para o aluno.
- Treino próprio do aluno: no máximo um por dia da semana (garantido no banco).
- Assinatura do personal: bloqueio manual pela administração (`users.status_active`), vencimento em `trainer_profiles.subscription_due_date`.

## Desenvolvimento
- WebSocket do chat: `php artisan reverb:start` (porta 8080; chaves `REVERB_*` no `.env`). O front lê `VITE_REVERB_*` no `.env` dele.
- Testes: `php artisan test` (banco MySQL separado `techfit_test`, ver `phpunit.xml`).
- Dados de demonstração: `php artisan db:seed --class=StudentAreaDemoSeeder` (senha `password`).
- Fotos de perfil: `php artisan storage:link`.
