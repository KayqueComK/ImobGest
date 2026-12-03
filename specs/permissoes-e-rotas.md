# Especificação — Regras de Negócio, Permissões (RLS) e Rotas

---

## 1. Regras de Negócio por Entidade

- **Perfis (`perfis`):**
  - Todo cadastro público cria automaticamente uma linha em `perfis` via trigger no PostgreSQL com `perfil = 'usuario'`.
  - O primeiro `admin` é promovido manualmente via SQL no SQL Editor do Supabase.
  - Nenhum usuário pode alterar o próprio campo `perfil` nem excluir a própria conta (garantido no banco por RLS com `WITH CHECK` e pela função RPC).
  - Administradores podem editar `nome` e `perfil` de **outros** usuários (política `perfis_update_admin_outros_usuarios`) e excluir **outros** usuários via função RPC `excluir_usuario_admin(p_user_id)` (`SECURITY DEFINER`), respeitando `ON DELETE RESTRICT` caso haja imóveis ou locações vinculados.
  - Em sala de aula, a confirmação de e-mail no Supabase Auth deve ficar desativada para evitar bloqueio pelo limite por hora do envio padrão.
- **Tipos de imóveis (`tipos_imoveis`):**
  - Nome único (`UNIQUE`) e controle de ativação (`ativo`).
  - Não pode ser excluído se houver imóvel vinculado (`ON DELETE RESTRICT`).
- **Imóveis (`imoveis`):**
  - Registra o tipo (`id_tipo_imovel`) e o administrador cadastrador (`user_id = auth.uid()`).
  - Não pode ser excluído se houver locação vinculada (`ON DELETE RESTRICT`).
- **Locações (`locacoes`):**
  - Liga um imóvel (`id_imovel`) a um inquilino (`user_id`).
  - `data_fim`, quando informada, deve ser maior ou igual a `data_inicio`.
  - **Regra de unicidade:** apenas uma locação com `status = 'ativa'` por imóvel ao mesmo tempo.
  - **Sincronização de status na aplicação:** ao criar locação `ativa`, o imóvel passa para `alugado`; ao encerrar/cancelar, o imóvel retorna para `disponivel` (se não estiver `inativo`).
- **Pagamentos (`pagamentos_alugueis`):**
  - Se `status = 'pago'`, `data_pagamento` é obrigatória.
  - Se `status` for `'pendente'` ou `'atrasado'`, `data_pagamento` deve permanecer `NULL`.

---

## 2. Matriz de Permissões (`entidade × ação × perfil`)

| Entidade | Ação | Visitante | `usuario` | `admin` | Regra RLS no Supabase |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **`perfis`** | `SELECT` | Não | Apenas o próprio | Todos | `user_id = auth.uid() OR is_admin()` |
| | `INSERT` | Não (via API)* | Não | Não (via API)* | Somente via trigger `handle_new_user()` |
| | `UPDATE` | Não | Apenas próprio `nome` | Próprio `nome`; `nome` e `perfil` de **outros** usuários | `WITH CHECK` trava autoalteração do próprio `perfil`; política `perfis_update_admin_outros_usuarios` exige `is_admin() AND user_id <> auth.uid()` |
| | `DELETE` | Não | Não | Apenas **outros** usuários (via RPC) | Sem `DELETE` direto na tabela; exclusão via RPC `excluir_usuario_admin(uuid)` (`SECURITY DEFINER`, bloqueia autoexclusão e respeita `ON DELETE RESTRICT`) |
| **`tipos_imoveis`** | `SELECT` | Não | Sim (autenticado) | Sim | `USING (true)` para `authenticated` |
| | `INSERT / UPDATE / DELETE` | Não | Não | Sim | `is_admin()` |
| **`imoveis`** | `SELECT` | Não | `disponivel` **ou** imóvel de locação própria *(Opção A)* | Todos | `is_admin() OR status = 'disponivel' OR EXISTS (locacoes do usuário)` |
| | `INSERT` | Não | Não | Sim | `is_admin() AND user_id = auth.uid()` |
| | `UPDATE / DELETE` | Não | Não | Sim | `is_admin()` |
| **`locacoes`** | `SELECT` | Não | Apenas as próprias | Todas | `is_admin() OR user_id = auth.uid()` |
| | `INSERT / UPDATE / DELETE` | Não | Não | Sim | `is_admin()` |
| **`pagamentos_alugueis`** | `SELECT` | Não | Apenas os das próprias locações | Todos | `is_admin() OR EXISTS (locação pai com user_id = auth.uid())` |
| | `INSERT / UPDATE / DELETE` | Não | Não | Sim | `is_admin()` |

*\*Visitantes realizam cadastro via Supabase Auth (`signUp`), e o trigger do banco cria a linha em `perfis` sempre como `'usuario'`.*

### Camada de Interface vs. Camada de Segurança (RLS)
- **Frontend (`RotaPrivada`, `RotaAdmin`, menus condicionais):** controla apenas a **experiência do usuário**, evitando mostrar páginas ou botões que o usuário não deve usar.
- **Banco de dados (RLS + `is_admin()` com `SECURITY DEFINER`):** aplica a **segurança real**, impedindo qualquer acesso ou gravação indevida mesmo se alguém enviar requisições diretamente para a API do Supabase.

---

## 3. Telas, Rotas e Padrões de UI

### Mapa de Rotas (React Router)

| Caminho | Acesso | Proteção | Finalidade |
| :--- | :--- | :--- | :--- |
| `/login` | Público | Redireciona para `/` se já logado | Login com e-mail e senha. |
| `/cadastro` | Público | Redireciona para `/` se já logado | Cadastro público (nasce como `usuario`). |
| `/` | Autenticado | `RotaPrivada` | Redireciona com `<Navigate replace />` para `/admin` ou `/minha-area`. |
| `/admin` | `admin` | `RotaPrivada` + `RotaAdmin` | Dashboard administrativo com indicadores básicos. |
| `/admin/tipos-imoveis` | `admin` | `RotaPrivada` + `RotaAdmin` | Listagem e CRUD de tipos de imóveis. |
| `/admin/imoveis` | `admin` | `RotaPrivada` + `RotaAdmin` | Listagem, filtro por status e CRUD de imóveis. |
| `/admin/locacoes` | `admin` | `RotaPrivada` + `RotaAdmin` | Listagem, filtro por status e CRUD de locações. |
| `/admin/pagamentos` | `admin` | `RotaPrivada` + `RotaAdmin` | Listagem, filtro por status e CRUD de pagamentos. |
| `/admin/usuarios` | `admin` | `RotaPrivada` + `RotaAdmin` | Consulta, edição (nome/perfil) e exclusão de outros usuários cadastrados (`perfis`). |
| `/minha-area` | `usuario` | `RotaPrivada` | Resumo pessoal da locação ativa e próximos vencimentos. |
| `/imoveis` | `usuario` | `RotaPrivada` | Consulta dos imóveis permitidos (Opção A). |
| `/minhas-locacoes` | `usuario` | `RotaPrivada` | Consulta das próprias locações. |
| `/meus-pagamentos` | `usuario` | `RotaPrivada` | Vencimentos pendentes e histórico de pagamentos. |
| `*` | Qualquer | — | Página 404 amigável com retorno seguro. |

### Padrões obrigatórios de interface
- **Layout compartilhado** usando `<Outlet />` do React Router.
- **4 estados obrigatórios** em toda tela com dados remotos: **Loading**, **Erro (com botão "Tentar novamente")**, **Vazio** e **Sucesso**.
- **Formulários controlados** reutilizados para criar e editar a mesma entidade.
- **Confirmação obrigatória** antes de qualquer ação de exclusão.
- **Responsividade e acessibilidade:** compatível com celular e desktop, contraste adequado, foco visível e `label` ligado a cada campo.
