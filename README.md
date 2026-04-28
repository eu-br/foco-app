# Foco. — Guia de Deploy

Aplicação completa: React + Vite + Supabase + Vercel. Tudo gratuito até 1.000 usuários.

**Tempo total estimado:** 4-6 horas na primeira vez. Depois, deploys são automáticos a cada `git push`.

---

## Pré-requisitos (instale antes de começar)

```bash
node --version    # >= 18
npm --version     # >= 9
git --version
```

Contas que você vai precisar (todas grátis):
- [GitHub](https://github.com/signup)
- [Supabase](https://app.supabase.com)
- [Vercel](https://vercel.com/signup) — pode logar com GitHub

---

## Passo 1 — Subir o banco no Supabase (45 min)

### 1.1. Criar projeto

1. Em [app.supabase.com](https://app.supabase.com), clica **New Project**
2. Nome: `foco-prod` (ou o que preferir)
3. **Region: South America (São Paulo)** — menor latência pra usuários BR
4. Senha do banco: gere uma forte e **salva em local seguro**
5. Clica **Create new project** e aguarda ~2 minutos

### 1.2. Pegar credenciais

Quando o projeto subir, vai em **Settings → API** (ícone de engrenagem na barra lateral). Copia 3 valores:

```
Project URL              → vai virar VITE_SUPABASE_URL
anon / public key        → vai virar VITE_SUPABASE_ANON_KEY
service_role secret key  → guarde em local seguro, NÃO use no frontend
```

### 1.3. Rodar as migrations

Vai em **SQL Editor** (ícone </> na barra lateral) → **New query**.

Para cada arquivo abaixo, **copia o conteúdo, cola no editor, clica Run**, na ordem:

1. `supabase/migrations/0001_extensions.sql`
2. `supabase/migrations/0002_enums.sql`
3. `supabase/migrations/0003_tables.sql`
4. `supabase/migrations/0004_indexes.sql`
5. `supabase/migrations/0005_rls.sql`
6. `supabase/migrations/0006_views.sql`

> Cada arquivo vai dar `Success. No rows returned` ou similar. Se der erro, **pare** e leia a mensagem — geralmente é por ter pulado um arquivo anterior.

### 1.4. Popular dados

No mesmo SQL Editor, roda nesta ordem:

7. `supabase/seed/01_curriculum_seed.sql` (cria a árvore curricular BNCC — ~100 nós)
8. `supabase/seed/02_questions_seed.sql` (20 questões reais)

### 1.5. Verificar

No SQL Editor:

```sql
-- Deve retornar 5 disciplinas com questões
SELECT discipline, COUNT(*) FROM public.questions GROUP BY discipline ORDER BY discipline;

-- Deve retornar mais de 100 nós curriculares
SELECT COUNT(*) FROM public.curriculum_topics;
```

### 1.6. Configurar autenticação

1. Vai em **Authentication → Providers**
2. **Email** já vem habilitado. Garanta que `Confirm email` esteja ativo
3. Vai em **Authentication → URL Configuration**
4. Em **Site URL** coloca: `http://localhost:5173` (depois trocaremos pelo da Vercel)
5. Em **Redirect URLs** adiciona uma linha: `http://localhost:5173/**`

---

## Passo 2 — Rodar local (30 min)

### 2.1. Instalar dependências

Dentro da pasta do projeto:

```bash
npm install
```

### 2.2. Configurar variáveis

```bash
cp .env.example .env.local
```

Edita `.env.local` colando os valores do Supabase:

```
VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
VITE_SUPABASE_ANON_KEY=eyJxxxxxxx...
```

### 2.3. Rodar

```bash
npm run dev
```

Abre `http://localhost:5173`. Você deve ver a tela de login.

### 2.4. Primeiro login (você é o primeiro usuário)

1. Digita seu email na tela
2. Vai no email, clica no magic link
3. Volta pro app — já tá logado
4. Faz o onboarding (nome, ano, data ENEM, curso)
5. Pronto: testa Início → Estudo → responde questões

> Se der erro "user not found" ou similar no onboarding, é porque a tabela
> `users` precisa de uma linha pra você. O onboarding já trata isso —
> só finaliza o fluxo até o último step.

---

## Passo 3 — Subir no GitHub (10 min)

```bash
git init
git add .
git commit -m "Foco. — primeiro deploy"

# Cria o repo via CLI (opcional, recomendado)
gh repo create foco-app --public --source=. --push

# OU manual: cria em https://github.com/new
# git remote add origin https://github.com/SEU-USER/foco-app.git
# git branch -M main
# git push -u origin main
```

---

## Passo 4 — Deploy na Vercel (15 min)

### 4.1. Importar projeto

1. Em [vercel.com/new](https://vercel.com/new), escolhe seu repositório
2. **Framework Preset:** Vite (deve detectar sozinho)
3. **Build Command:** `npm run build` (já vem)
4. **Output Directory:** `dist` (já vem)
5. Em **Environment Variables**, adiciona as duas:
   - `VITE_SUPABASE_URL` = (sua URL do Supabase)
   - `VITE_SUPABASE_ANON_KEY` = (sua anon key)
6. Clica **Deploy**

Em 90 segundos vai estar em `https://foco-app-XXX.vercel.app`.

### 4.2. Atualizar URLs no Supabase

Volta no Supabase → **Authentication → URL Configuration**:

- **Site URL:** muda pra `https://foco-app-XXX.vercel.app`
- **Redirect URLs:** adiciona `https://foco-app-XXX.vercel.app/**`

Isso faz os magic links irem pro lugar certo em produção.

### 4.3. Testar em produção

Abre a URL da Vercel e faz login. Faz o fluxo completo de novo. Funcionou? **Manda pra alguém testar.**

---

## Passo 5 — Deploys futuros (automáticos)

A partir de agora:

```bash
git add .
git commit -m "feat: adiciona X"
git push
```

A Vercel detecta o push e refaz o deploy automaticamente em ~90 segundos. Nada mais a configurar.

---

## Próximos passos sugeridos

- [ ] Testar no Motorola G22 ou Android mid-tier real (lição do Lucas)
- [ ] Adicionar mais 50 questões reais via SQL Editor
- [ ] Adicionar 1-2 temas de redação de exemplo
- [ ] Configurar domínio próprio na Vercel (R$ 40/ano em registro.br)
- [ ] Habilitar Sentry (5 min, free tier) pra capturar erros em produção
- [ ] Sprint 2: refatorar componentes em "cascas" reutilizáveis
- [ ] Sprint 3: adicionar cache local (Dexie) e fila offline
- [ ] Sprint 4: plugar Anthropic API pro Tutor IA e correção de redação

---

## Solução de problemas

**Erro "Invalid API key"**
→ Você pegou a chave errada. Use a `anon public`, NUNCA a `service_role` no frontend.

**Magic link não chega**
→ Spam. Em desenvolvimento, dá pra bypassar: vai em
**Authentication → Users → Add user** e cria manualmente com senha.

**Erro de RLS ao inserir attempts**
→ Verifica se a linha em `public.users` foi criada. O onboarding cuida disso —
caso tenha pulado, cria manualmente:
```sql
INSERT INTO public.users (id, display_name, onboarding_done)
VALUES ('SEU-AUTH-UUID', 'Seu Nome', true);
```

**Build da Vercel falha**
→ Confere se as env vars `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`
estão configuradas no painel da Vercel.

**App carrega mas dados não aparecem**
→ Provavelmente o seed não rodou. No SQL Editor:
`SELECT COUNT(*) FROM public.questions WHERE status='published';`
Tem que dar 20.

---

## Custo mensal estimado

| Item | Custo |
|---|---|
| Vercel Free (hobby) | R$ 0 |
| Supabase Free (até 50k linhas, 500MB) | R$ 0 |
| Domínio próprio (opcional) | R$ 3,33/mês (R$ 40/ano) |
| **Total para beta de 1.000 usuários** | **~R$ 0-4/mês** |

Quando passar de 50k linhas no Supabase ou começar a usar IA, vira ~R$ 125/mês (Supabase Pro).

---

## Arquitetura de uma olhada

```
foco-app/
├── src/
│   ├── lib/supabase.js          # cliente único
│   ├── api/
│   │   ├── mappers.js            # row → domain object
│   │   ├── questions.js
│   │   ├── attempts.js
│   │   ├── flashcards.js
│   │   └── index.js              # redacao, progress, user, auth
│   ├── hooks/index.js            # TanStack Query hooks
│   ├── screens/                  # 7 telas
│   └── App.jsx                   # roteamento por estado
├── supabase/
│   ├── migrations/               # 6 arquivos SQL
│   └── seed/                     # currículo + questões
└── ...
```

A regra: **componentes nunca falam direto com Supabase**. Sempre passam por `hooks/` que chamam `api/` que chama `lib/supabase.js`. Isso permite trocar o backend depois sem mudar UI.
