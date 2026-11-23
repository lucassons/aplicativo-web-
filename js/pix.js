/* Forja — Pix: valida a chave e monta o "Pix copia e cola" (BR Code) com valor, nome, cidade e código do pedido.
   O mesmo código vira o QR Code. Padrão do Banco Central (EMV QRCPS-MPM). */
(function () {
  'use strict';
  const F = (window.F = window.F || {});

  // CRC16-CCITT (polinômio 0x1021, início 0xFFFF): fecha o código do Pix
  function crc16(str) {
    let crc = 0xffff;
    for (let i = 0; i < str.length; i++) {
      crc ^= str.charCodeAt(i) << 8;
      for (let j = 0; j < 8; j++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
    return crc.toString(16).toUpperCase().padStart(4, '0');
  }
  const tlv = (id, v) => id + String(v.length).padStart(2, '0') + v;

  function cpfOk(d) {
    if (!/^\d{11}$/.test(d) || /^(\d)\1+$/.test(d)) return false;
    for (let t = 9; t < 11; t++) {
      let s = 0;
      for (let i = 0; i < t; i++) s += +d[i] * (t + 1 - i);
      if (((s * 10) % 11) % 10 !== +d[t]) return false;
    }
    return true;
  }
  function cnpjOk(d) {
    if (!/^\d{14}$/.test(d) || /^(\d)\1+$/.test(d)) return false;
    for (let t = 12; t < 14; t++) {
      let s = 0,
        p = t - 7;
      for (let i = 0; i < t; i++) {
        s += +d[i] * p--;
        if (p < 2) p = 9;
      }
      if (((s % 11) < 2 ? 0 : 11 - (s % 11)) !== +d[t]) return false;
    }
    return true;
  }

  // tipos: cpfcnpj, tel, email, rand
  const TYPES = [
    ['cpfcnpj', 'CPF ou CNPJ'],
    ['tel', 'Celular'],
    ['email', 'E-mail'],
    ['rand', 'Chave aleatória'],
  ];
  // devolve { ok, key, msg }: a chave como o Pix exige (celular com +55, CPF/CNPJ só números…)
  function normKey(type, raw) {
    const v = String(raw || '').trim();
    if (!v) return { ok: false, msg: 'Coloque a sua chave Pix.' };
    if (type === 'email') {
      const e = v.toLowerCase();
      return /^[^\s@]{1,64}@[^\s@]{1,100}\.[a-z]{2,}$/.test(e) && e.length <= 77 ? { ok: true, key: e } : { ok: false, msg: 'Esse e-mail não parece certo.' };
    }
    if (type === 'rand') {
      const k = v.toLowerCase();
      return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(k) ? { ok: true, key: k } : { ok: false, msg: 'A chave aleatória tem este jeito: 123e4567-e89b-12d3-a456-426614174000.' };
    }
    const d = v.replace(/\D/g, '');
    if (type === 'tel') {
      let n = d;
      if (/^55\d{10,11}$/.test(n) && /^\+/.test(v)) n = n.slice(2);
      if (n.length === 13 && n.startsWith('55')) n = n.slice(2);
      if (!/^\d{2}9?\d{8}$/.test(n) || !/^[1-9]\d/.test(n)) return { ok: false, msg: 'Celular com DDD, ex.: (84) 99999-1234.' };
      return { ok: true, key: '+55' + n };
    }
    if (d.length === 11) return cpfOk(d) ? { ok: true, key: d } : { ok: false, msg: 'Esse CPF não confere. Confira os números.' };
    if (d.length === 14) return cnpjOk(d) ? { ok: true, key: d } : { ok: false, msg: 'Esse CNPJ não confere. Confira os números.' };
    return { ok: false, msg: 'CPF tem 11 números e CNPJ tem 14.' };
  }
  // para mostrar sem expor tudo: ••••1234
  function mask(type, key) {
    if (type === 'email') return key.replace(/^(.).*(@.*)$/, '$1•••$2');
    if (type === 'rand') return '••••' + key.slice(-4);
    if (type === 'tel') return '+55 •• •••••' + key.slice(-4);
    return '•••' + key.slice(-4);
  }
  // só letras sem acento, números e espaço, em maiúsculas (o Pix aceita isto com folga)
  const clean = (s, n) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim().toUpperCase().slice(0, n).trim();
  const money = (n) => (Math.round(Number(n) * 100) / 100).toFixed(2);

  /* o "Pix copia e cola": { key, name, city, amount (opcional), txid, msg } */
  function payload(o) {
    const name = clean(o.name, 25) || 'RECEBEDOR';
    const city = clean(o.city, 15) || 'BRASIL';
    const txid = String(o.txid || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 25) || '***';
    let acct = tlv('00', 'BR.GOV.BCB.PIX') + tlv('01', o.key);
    const msg = clean(o.msg, 40);
    if (msg && (acct + tlv('02', msg)).length <= 99) acct += tlv('02', msg);
    let s = tlv('00', '01') + tlv('01', '11') + tlv('26', acct) + tlv('52', '0000') + tlv('53', '986');
    if (o.amount > 0) s += tlv('54', money(o.amount));
    s += tlv('58', 'BR') + tlv('59', name) + tlv('60', city) + tlv('62', tlv('05', txid));
    s += '6304';
    return s + crc16(s);
  }
  // confere um código de Pix (usado nos testes): o CRC bate?
  const check = (p) => /6304[0-9A-F]{4}$/.test(p) && crc16(p.slice(0, -4)) === p.slice(-4);

  function qrSvg(text) {
    const g = F.qrcode(0, 'M');
    g.addData(text);
    g.make();
    return g.createSvgTag({ cellSize: 4, margin: 3, scalable: true });
  }
  const brl = (n) => 'R$ ' + Number(n).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  F.pix = { TYPES, normKey, mask, payload, check, crc16, qrSvg, brl, clean };
})();
