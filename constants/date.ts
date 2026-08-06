export const nomesMeses = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

export const diasSemana = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

export function pad(n: number | string) {
  return String(n).padStart(2, "0");
}

export function getDataISO(ano: number, mes: number, dia: number) {
  return `${ano}-${pad(mes + 1)}-${pad(dia)}`;
}

export function getDataHoje() {
  const hoje = new Date();
  return getDataISO(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
}

export function formatarDataExibicao(dataISO: string) {
  const [ano, mes, dia] = dataISO.split("-");
  return `${dia}/${mes}/${ano}`;
}

export function formatarDataPorExtenso(dataISO: string) {
  const [, mes, dia] = dataISO.split("-").map(Number);
  return `${dia} de ${nomesMeses[mes - 1]}`;
}