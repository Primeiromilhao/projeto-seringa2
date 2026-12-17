/* Seringa — configuração regional. Não altera nem migra os dados de saúde. */
(function () {
 "use strict";
 const CHAVE = "seringa_pais";
 window.PAISES = {
 br: {
 id: "br", nome: "Brasil", locale: "pt-BR", sistema: "SUS",
 regulador: "Anvisa", urlRegulador: "https://consultas.anvisa.gov.br/",
 emergencia: { nome: "SAMU — Emergência médica", numero: "192", tel: "192", horario: "24 horas" },
 contactos: [
 { nome: "SAMU — Emergência médica", numero: "192", tel: "192" }
 ],
 guia: "Guia SUS", fonteEmergencia: ""
 },
 pt: {
 id: "pt", nome: "Portugal", locale: "pt-PT", sistema: "SNS — Serviço Nacional de Saúde",
 regulador: "INFARMED", urlRegulador: "https://www.infarmed.pt",
 emergencia: { nome: "Emergência médica", numero: "112", tel: "112", horario: "24 horas" },
 contactos: [
 { nome: "Emergência médica", numero: "112", tel: "112", horario: "24 horas" },
 { nome: "SNS 24 — situações não urgentes", numero: "808 24 24 24", tel: "808242424", nota: "Ligue antes de se deslocar às urgências." },
 { nome: "CIAV — Centro de Informação Antivenenos", numero: "800 250 250", tel: "800250250", horario: "24 horas · gratuito", nota: "Em caso de engano na quantidade ou intoxicação." },
 { nome: "Linha do Medicamento", numero: "800 222 444", tel: "800222444" }
 ],
 guia: "Guia SNS",
 urlSNS24: "https://www.sns24.gov.pt",
 fonteEmergencia: "https://www.gov.pt/guias/contactos-de-emergencia-em-portugal",
 avisoBulaBrasileira: "Informação da bula brasileira. Em Portugal, confirme no folheto informativo ou com o farmacêutico.",
 confirmacao: "Confirme com o seu médico ou farmacêutico."
 }
 };
 function paisAtual() {
 try {
 const guardado = localStorage.getItem(CHAVE);
 if (guardado && window.PAISES[guardado]) return window.PAISES[guardado];
 } catch (e) { /* armazenamento indisponível */ }
 let fuso = "", idioma = "";
 try { fuso = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) {}
 try { idioma = navigator.language || ""; } catch (e) {}
 const portugal = ["Europe/Lisbon", "Atlantic/Madeira", "Atlantic/Azores"].includes(fuso) || /^pt-PT$/i.test(idioma);
 return window.PAISES[portugal ? "pt" : "br"];
 }
 function mudarPais(id) {
 if (!Object.prototype.hasOwnProperty.call(window.PAISES, id)) throw new Error("País inválido.");
 try { localStorage.setItem(CHAVE, id); } catch (e) { throw new Error("Não foi possível guardar a escolha do país neste aparelho."); }
 const pais = window.PAISES[id];
 try { window.dispatchEvent(new CustomEvent("seringa:pais-alterado", { detail: { id: id } })); } catch (e) {}
 return pais;
 }
 window.paisAtual = paisAtual;
 window.mudarPais = mudarPais;
})();