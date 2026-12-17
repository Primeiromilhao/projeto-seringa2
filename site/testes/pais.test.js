/* Node.js — testes sem dependências: node testes/pais.test.js */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const codigo = fs.readFileSync(require('node:path').join(__dirname, '../app/pais.js'), 'utf8');
function ambiente({ fuso = 'Europe/Lisbon', idioma = 'pt-PT', guardado = null } = {}) {
 const dados = new Map();
 if (guardado !== null) dados.set('seringa_pais', guardado);
 const eventos = [];
 const contexto = {
 window: {
 dispatchEvent: e => eventos.push(e),
 addEventListener: () => {}
 },
 localStorage: {
 getItem: k => dados.has(k) ? dados.get(k) : null,
 setItem: (k, v) => dados.set(k, String(v))
 },
 navigator: { language: idioma },
 Intl: { DateTimeFormat: () => ({ resolvedOptions: () => ({ timeZone: fuso }) }) },
 CustomEvent: function (type, options) { this.type = type; this.detail = options.detail; }
 };
 contexto.window.window = contexto.window;
 vm.runInNewContext(codigo, contexto);
 return { w: contexto.window, dados, eventos };
}
function teste(nome, fn) {
 try { fn(); console.log('OK:', nome); }
 catch (e) { console.error('FALHOU:', nome, e); process.exitCode = 1; }
}
teste('Portugal é detetado pelo fuso Europe/Lisbon', () => {
 assert.equal(ambiente().w.paisAtual().id, 'pt');
});
teste('Portugal é detetado pelo fuso Atlantic/Madeira', () => {
 assert.equal(ambiente({ fuso: 'Atlantic/Madeira', idioma: 'en-US' }).w.paisAtual().id, 'pt');
});
teste('Portugal é detetado pelo fuso Atlantic/Azores', () => {
 assert.equal(ambiente({ fuso: 'Atlantic/Azores', idioma: 'en-US' }).w.paisAtual().id, 'pt');
});
teste('Portugal é detetado pelo idioma pt-PT', () => {
 assert.equal(ambiente({ fuso: 'Europe/Paris', idioma: 'pt-PT' }).w.paisAtual().id, 'pt');
});
teste('O idioma pt-BR não seleciona Portugal', () => {
 assert.equal(ambiente({ fuso: 'America/Sao_Paulo', idioma: 'pt-BR' }).w.paisAtual().id, 'br');
});
teste('O Brasil é o país predefinido fora dos fusos portugueses', () => {
 assert.equal(ambiente({ fuso: 'Europe/Paris', idioma: 'en-US' }).w.paisAtual().id, 'br');
});
teste('A escolha guardada prevalece sobre a deteção automática', () => {
 assert.equal(ambiente({ fuso: 'Europe/Lisbon', idioma: 'pt-PT', guardado: 'br' }).w.paisAtual().id, 'br');
});
teste('Uma escolha inválida guardada não é aceite', () => {
 assert.equal(ambiente({ fuso: 'America/Sao_Paulo', idioma: 'pt-BR', guardado: 'xx' }).w.paisAtual().id, 'br');
});
teste('mudarPais guarda Portugal no localStorage', () => {
 const a = ambiente({ fuso: 'Europe/Paris' });
 a.w.mudarPais('pt');
 assert.equal(a.dados.get('seringa_pais'), 'pt');
 assert.equal(a.w.paisAtual().id, 'pt');
});
teste('mudarPais guarda Brasil no localStorage', () => {
 const a = ambiente({ fuso: 'Europe/Lisbon' });
 a.w.mudarPais('br');
 assert.equal(a.dados.get('seringa_pais'), 'br');
 assert.equal(a.w.paisAtual().id, 'br');
});
teste('mudarPais rejeita identificadores desconhecidos', () => {
 const a = ambiente();
 assert.throws(() => a.w.mudarPais('es'), /País inválido/);
});
teste('A mudança de país emite um evento', () => {
 const a = ambiente();
 a.w.mudarPais('pt');
 assert.equal(a.eventos.length, 1);
 assert.equal(a.eventos[0].type, 'seringa:pais-alterado');
 assert.equal(a.eventos[0].detail.id, 'pt');
});
teste('Portugal tem os quatro contactos e números oficiais definidos', () => {
 const p = ambiente().w.PAISES.pt;
 assert.deepEqual(Array.from(p.contactos, c => c.tel), ['112', '808242424', '800250250', '800222444']);
 assert.equal(p.urlRegulador, 'https://www.infarmed.pt');
 assert.equal(p.urlSNS24, 'https://www.sns24.gov.pt');
 assert.equal(p.emergencia.tel, '112');
});
teste('Brasil mantém o contacto de emergência 192', () => {
 const p = ambiente().w.PAISES.br;
 assert.equal(p.emergencia.tel, '192');
 assert.equal(p.contactos[0].tel, '192');
 assert.equal(p.locale, 'pt-BR');
});
teste('Portugal usa pt-PT e a indicação de folheto informativo', () => {
 const p = ambiente().w.PAISES.pt;
 assert.equal(p.locale, 'pt-PT');
 assert.match(p.avisoBulaBrasileira, /folheto informativo/);
});
