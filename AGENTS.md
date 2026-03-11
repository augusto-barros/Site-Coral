# Repository Guidelines

## Project Structure & Module Organization
- `src/app/` contains App Router routes (`/songs`, `/songs/[slug]`) and global layout/styles.
- `src/components/` holds reusable UI and feature components (e.g., `AudioMixer`, `SheetMusicViewer`).
- `src/data/` stores structured song data (`songs.ts`).
- `src/types/` defines shared TypeScript types.
- `public/` hosts static assets such as sheet music and audio files:
  - `public/scores/` for PDFs
  - `public/audio/` for MP3s

## Build, Test, and Development Commands
- `npm run dev` inicia o servidor de desenvolvimento local.
- `npm run build` gera o build de produção.
- `npm run start` executa o build de produção.
- `npm run lint` roda o ESLint para checar estilo e qualidade.

## Coding Style & Naming Conventions
- TypeScript + React (App Router). Use indentação de 2 espaços.
- Componentes em `PascalCase` (ex.: `SongCard.tsx`).
- Hooks seguem o padrão `useX`.
- Tailwind é o principal método de estilo; mantenha listas de classes legíveis e evite estilos inline.
- shadcn/ui é a biblioteca base de componentes (`src/components/ui`).

## Testing Guidelines
Ainda não há testes automatizados. Se adicionar testes, documente o framework e inclua scripts em `package.json`. Prefira testes próximos ao código em `src/**` (ex.: `ComponentName.test.tsx`).

## Commit & Pull Request Guidelines
- Use Conventional Commits como no histórico: `feat: ...`, `refactor: ...`.
- PRs devem incluir descrição concisa, screenshots para mudanças visuais (preferência para mobile) e links para issues/tarefas relacionadas, quando houver.

## Configuration & Assets
- Atualize os metadados das músicas em `src/data/songs.ts`.
- Mantenha PDFs e áudios em `public/scores` e `public/audio` com caminhos compatíveis com o arquivo de dados.
