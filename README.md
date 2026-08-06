# AppMinisterio — Escola Bíblica IBJI

Aplicativo mobile de gestão da Escola Bíblica da **Igreja Batista** (IBJI), desenvolvido com **Expo / React Native** e **Firebase**. O app gerencia turmas, alunos, presenças, agenda de eventos, escala de professores e o fluxo de aprovação de novos professores.

## Funcionalidades

- **Autenticação com perfis**: login e cadastro com três perfis — `admin`, `lider` e `professor`.
- **Aprovação de cadastros**: novos usuários entram como `pendente` e só acessam o app após aprovação de um líder ou administrador.
- **Turmas**: criação, edição e exclusão de turmas com professor responsável, sala, horário e cor de identificação.
- **Alunos**: cadastro, edição e remoção de alunos vinculados às turmas.
- **Presença**: chamada diária por turma com contador de presentes/ausentes, motivo de ausência e resumo.
- **Agenda**: calendário mensal com eventos, horários, urgência e turmas relacionadas.
- **Escala**: calendário mensal de escala de professores com urgência.
- **Histórico**: frequência por aluno e por turma, listas de presenças por data e gerenciamento de pedidos de cadastro.

## Stack

| Tecnologia | Uso |
|---|---|
| [Expo SDK 54](https://docs.expo.dev/versions/v54.0.0/) | Framework React Native |
| React Native 0.81 + React 19 | UI |
| expo-router v6 | Navegação por arquivos |
| TypeScript | Tipagem |
| Firebase Auth + Firestore | Autenticação e banco de dados |

## Estrutura do projeto

```
app/
├── _layout.tsx          # Layout raiz (AuthProvider + Stack)
├── index.tsx            # Tela de login
├── register.tsx         # Cadastro com aprovação
└── (app)/               # Área autenticada (abas)
    ├── _layout.tsx      # Navegação por abas
    ├── index.tsx        # Dashboard (turmas, alunos, presentes/ausentes)
    ├── turmas/          # CRUD de turmas e alunos
    ├── alunos/          # Lista de alunos (busca global)
    ├── presenca/        # Chamada e resumo do dia
    ├── agenda/          # Calendário de eventos
    ├── escala/          # Calendário de escala de professores
    └── historico/       # Frequências, listas de presenças e pedidos
components/
├── CalendarioMensal.tsx # Calendário compartilhado (agenda/escala)
└── UrgenciaBadge.tsx    # Badge de urgência compartilhado
contexts/AuthContext.tsx # Contexto de autenticação (login, registro, logout)
firebaseConfig.ts        # Inicialização do Firebase
constants/
├── theme.ts             # Paleta de cores compartilhada
├── types.ts             # Tipos compartilhados (Turma, Aluno, PresencaInfo)
├── date.ts              # Utilitários de data (hoje, ISO, formatação)
└── urgency.ts           # Níveis de urgência e cores
```

## Pré-requisitos

- Node.js 18+
- Conta no [Firebase](https://firebase.google.com) com um projeto criado
- [Expo Go](https://expo.dev/go) no celular, ou emulador Android/iOS

## Configuração do Firebase

1. Crie um projeto no [Firebase Console](https://console.firebase.google.com).
2. Ative **Authentication** → método **E-mail/Senha**.
3. Ative **Cloud Firestore** em modo de produção.
4. Defina as **regras de segurança do Firestore** (veja a seção abaixo).
5. Copie as credenciais do projeto para o arquivo `firebaseConfig.ts` (ou use variáveis `EXPO_PUBLIC_*`).

Estrutura de coleções utilizada:

```
users/{uid}                    → { name, email, role, status, createdAt }
turmas/{turmaId}               → { nome, professorResponsavel, sala, horario, cor, alunosCount, createdAt }
turmas/{turmaId}/alunos/{id}   → { nomeCrianca, responsavelTelefone, ... }
turmas/{turmaId}/chamadas/{data} → { presencas: { alunoId: { presente, motivo } }, data, updatedAt }
escalas/{id}                   → { professorNome, turma, funcao, data, horarioInicio, horarioFim, urgencia, agendadoPor }
eventos/{id}                   → { titulo, data, horarioInicio, horarioFim, descricao, urgencia, turmasRelacionadas, agendadoPor }
```

> **Importante**: o controle de permissões atual é feito apenas na interface. Sem regras no Firestore, qualquer pessoa com a chave pública do app pode ler/alterar os dados. Configure as regras para bloquear acesso público (veja a seção "Segurança" abaixo).

## Como executar

```bash
npm install
npx expo start
```

Opções:

```bash
npm run android   # emulador Android
npm run ios       # simulador iOS
npm run web       # navegador
```

## Scripts

| Comando | Descrição |
|---|---|
| `npm start` | Inicia o servidor de desenvolvimento do Expo |
| `npm run android` | Abre o app no Android |
| `npm run ios` | Abre o app no iOS |
| `npm run web` | Abre o app no navegador |
| `npm run lint` | Executa o ESLint |

## Segurança e boas práticas pendentes

- **Firestore rules (crítico)**: defina regras no Firebase Console para restringir leitura/escrita por `auth.uid` e `request.auth`, e valide `role`/`status` no servidor. Nunca dependa apenas dos botões de permissão da UI.
- **Variáveis de ambiente**: mova as credenciais do Firebase de `firebaseConfig.ts` para variáveis `EXPO_PUBLIC_*` e mantenha o arquivo `.env` fora do versionamento.
- **App Check**: ative o [Firebase App Check](https://firebase.google.com/docs/app-check) para bloquear acessos fora do seu app.

## Licença

Projeto privado.
