# LogiTrack Painel

Painel web da [LogiTrack API](https://github.com/gusfatarelli/logitrack-api). Mostra os indicadores de entrega, a lista de cargas com filtros, o histórico de rastreio de cada carga e permite cadastrar cargas e registrar movimentações.

**Demonstração:** https://gusfatarelli.github.io/logitrack-painel/ (login de teste já vem preenchido)

![Visão geral](docs/visao-geral.jpg)

## Tecnologias

React 19, TypeScript, Vite, React Router, Recharts para os gráficos e Vitest para os testes. O deploy é feito pelo GitHub Actions no GitHub Pages.

## Rodando local

```bash
npm install
npm run dev
```

Abre em `http://localhost:5173`.

Sem configurar nada, o painel roda em **modo demonstração**: usa dados de exemplo que ficam no próprio navegador. Para usar a API de verdade, suba a LogiTrack API e crie um arquivo `.env`:

```
VITE_API_URL=http://localhost:8080
```

Login de teste: `operador@logitrack.dev` / `logitrack123`.

## Telas

- **Login**: chama `POST /api/auth/login`, guarda o token JWT e manda ele no header `Authorization` das próximas requisições. Se o token vencer, a API responde 401 e o painel volta para o login.
- **Visão geral**: taxa de entregas no prazo, cargas atrasadas, tempo médio de trânsito, gráfico de desempenho por transportadora e distribuição por situação.
- **Cargas**: tabela paginada com filtro por situação e por transportadora, marcando as atrasadas.
- **Detalhe da carga**: dados, linha do tempo do rastreio e formulário de movimentação. O formulário só oferece os próximos status permitidos (mesma regra da API).
- **Nova carga**: cadastro com os erros de validação da API aparecendo embaixo de cada campo.


## Organização do código

```
src/
├── api/          tipos, cliente HTTP e a API de demonstração
├── auth/         contexto de login e sessão no localStorage
├── components/   layout com menu e rota protegida, badge de status
├── dominio/      regras de status e cálculo de KPIs (com testes)
├── hooks/        useCarregar: busca dados com estado de carregando/erro
├── pages/        uma tela por arquivo
└── utils/        formatação de datas e peso
```

Algumas decisões:

- O painel conversa com a API por uma interface (`LogiTrackApi`). Existem duas implementações: a HTTP de verdade e a de demonstração. Isso permite publicar o painel funcionando no GitHub Pages sem precisar manter a API Java no ar.
- Uso `HashRouter` (URLs com `#/cargas`) porque o GitHub Pages não redireciona rotas desconhecidas para o `index.html`. Com hash, atualizar a página em qualquer tela funciona.
- Não usei biblioteca de estado global. Para o tamanho do projeto, um Context para o login e um hook simples de carregamento resolvem.

## Testes

```bash
npm test
```

## Deploy

A cada push na `main`, o workflow `.github/workflows/deploy.yml` roda lint, testes e build e publica no GitHub Pages. Para apontar a versão publicada para uma API real, crie a variável `VITE_API_URL` em *Settings > Secrets and variables > Actions > Variables*.

---

Feito por Gustavo Fatarelli · [LinkedIn](https://www.linkedin.com/in/gustavo-fatarelli/)
