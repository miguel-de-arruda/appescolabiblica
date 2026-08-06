export interface TurmaData {
  nome: string;
  professorResponsavel: string;
  sala: string;
  horario: string;
  cor: string;
}

export interface Turma extends TurmaData {
  id: string;
  alunosCount?: number;
}

export interface AlunoData {
  nomeCrianca: string;
  dataNascimento?: string;
  responsavelNome?: string;
  responsavelTelefone?: string;
  observacoes?: string;
}

export interface Aluno extends AlunoData {
  id: string;
}

export interface PresencaInfo {
  presente: boolean;
  motivo?: string;
}