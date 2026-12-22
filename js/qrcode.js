/*
 * Gerador mínimo de QR Code em SVG, sem dependências.
 *
 * Suporta modo Byte (UTF-8), nível de correção L, versões 1 a 6 (até 134 bytes),
 * suficiente para URLs de sites pessoais, #cv e ?lang=en.
 */
(function (raiz, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else raiz.QrCode = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // Versões 1..6, nível de correção L (capacidade em modo byte = totalData - 2).
  const VERSOES = [
    null,
    { versao: 1, totalData: 19, ecPorBloco: 7, blocos: 1, alinhamento: [] },
    { versao: 2, totalData: 34, ecPorBloco: 10, blocos: 1, alinhamento: [6, 18] },
    { versao: 3, totalData: 55, ecPorBloco: 15, blocos: 1, alinhamento: [6, 22] },
    { versao: 4, totalData: 80, ecPorBloco: 20, blocos: 1, alinhamento: [6, 26] },
    { versao: 5, totalData: 108, ecPorBloco: 26, blocos: 1, alinhamento: [6, 30] },
    { versao: 6, totalData: 136, ecPorBloco: 18, blocos: 2, alinhamento: [6, 34] },
  ];

  // Tabelas GF(256) com polinômio primitivo 0x11d.
  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];

  function gfMul(a, b) {
    return a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]];
  }

  function polyMul(p, q) {
    const out = new Uint8Array(p.length + q.length - 1);
    for (let i = 0; i < p.length; i++) {
      for (let j = 0; j < q.length; j++) out[i + j] ^= gfMul(p[i], q[j]);
    }
    return out;
  }

  function geradorRs(grau) {
    let g = Uint8Array.from([1]);
    for (let i = 0; i < grau; i++) g = polyMul(g, Uint8Array.from([1, EXP[i]]));
    return g;
  }

  function reedSolomon(dados, ecLen) {
    const gen = geradorRs(ecLen);
    const buf = new Uint8Array(dados.length + ecLen);
    buf.set(dados);
    for (let i = 0; i < dados.length; i++) {
      const coef = buf[i];
      if (coef !== 0) {
        for (let j = 0; j < gen.length; j++) buf[i + j] ^= gfMul(gen[j], coef);
      }
    }
    return buf.subarray(dados.length);
  }

  function codificarDados(bytes, info) {
    const maxBits = info.totalData * 8;
    const bits = [];
    const empurrar = (val, n) => {
      for (let i = n - 1; i >= 0; i--) bits.push((val >> i) & 1);
    };
    empurrar(0b0100, 4); // modo Byte
    empurrar(bytes.length, 8); // contagem em 8 bits (versões 1..9)
    for (let i = 0; i < bytes.length; i++) empurrar(bytes[i], 8);
    const term = Math.min(4, maxBits - bits.length);
    for (let i = 0; i < term; i++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);

    const out = new Uint8Array(info.totalData);
    for (let i = 0; i < bits.length; i += 8) {
      let b = 0;
      for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
      out[i >> 3] = b;
    }
    let idx = bits.length >> 3;
    const pad = [0xec, 0x11];
    let p = 0;
    while (idx < info.totalData) { out[idx++] = pad[p++ & 1]; }
    return out;
  }

  function intercalar(codewords, info) {
    const tamBloco = info.totalData / info.blocos;
    const dadosBlocos = [];
    const ecBlocos = [];
    for (let b = 0; b < info.blocos; b++) {
      const bloco = codewords.subarray(b * tamBloco, (b + 1) * tamBloco);
      dadosBlocos.push(bloco);
      ecBlocos.push(reedSolomon(bloco, info.ecPorBloco));
    }
    const final = [];
    for (let i = 0; i < tamBloco; i++) {
      for (let b = 0; b < info.blocos; b++) final.push(dadosBlocos[b][i]);
    }
    for (let i = 0; i < info.ecPorBloco; i++) {
      for (let b = 0; b < info.blocos; b++) final.push(ecBlocos[b][i]);
    }
    return final;
  }

  function bitsFormato(mask) {
    const dados5 = (0b01 << 3) | (mask & 7); // nível L = 0b01
    let r = dados5 << 10;
    for (let i = 14; i >= 10; i--) {
      if (r & (1 << i)) r ^= 0x537 << (i - 10);
    }
    return ((dados5 << 10) | r) ^ 0x5412;
  }

  function aplicarMascara(mask, r, c) {
    switch (mask) {
      case 0: return (r + c) % 2 === 0;
      case 1: return r % 2 === 0;
      case 2: return c % 3 === 0;
      case 3: return (r + c) % 3 === 0;
      case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
      case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
      case 7: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
      default: return false;
    }
  }

  function penalidade(m) {
    const n = m.length;
    let pts = 0;
    // Corridas horizontais e verticais >= 5.
    for (let r = 0; r < n; r++) {
      let cor = m[r][0], run = 1;
      for (let c = 1; c < n; c++) {
        if (m[r][c] === cor) { run++; if (run === 5) pts += 3; else if (run > 5) pts++; }
        else { cor = m[r][c]; run = 1; }
      }
    }
    for (let c = 0; c < n; c++) {
      let cor = m[0][c], run = 1;
      for (let r = 1; r < n; r++) {
        if (m[r][c] === cor) { run++; if (run === 5) pts += 3; else if (run > 5) pts++; }
        else { cor = m[r][c]; run = 1; }
      }
    }
    // Blocos 2x2 da mesma cor.
    for (let r = 0; r < n - 1; r++) {
      for (let c = 0; c < n - 1; c++) {
        const v = m[r][c];
        if (m[r][c + 1] === v && m[r + 1][c] === v && m[r + 1][c + 1] === v) pts += 3;
      }
    }
    // Proporção de módulos escuros.
    let escuros = 0;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (m[r][c]) escuros++;
    pts += Math.floor(Math.abs(escuros * 100 / (n * n) - 50) / 5) * 10;
    return pts;
  }

  function montarBase(info) {
    const n = 17 + 4 * info.versao;
    const m = Array.from({ length: n }, () => new Uint8Array(n));
    const fixo = Array.from({ length: n }, () => new Uint8Array(n));

    const set = (r, c, v) => {
      if (r < 0 || c < 0 || r >= n || c >= n) return;
      m[r][c] = v ? 1 : 0;
      fixo[r][c] = 1;
    };

    // Finder patterns (7x7) + separador branco.
    const finder = (r0, c0) => {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const borda = dr === -1 || dr === 7 || dc === -1 || dc === 7;
          const externo = dr === 0 || dr === 6 || dc === 0 || dc === 6;
          const centro = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
          set(r0 + dr, c0 + dc, !borda && (externo || centro));
        }
      }
    };
    finder(0, 0);
    finder(0, n - 7);
    finder(n - 7, 0);

    // Alignment pattern (5x5) para versões >= 2.
    if (info.alinhamento.length) {
      const centro = info.alinhamento[info.alinhamento.length - 1];
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const escuro = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
          set(centro + dr, centro + dc, escuro);
        }
      }
    }

    // Timing patterns.
    for (let i = 8; i < n - 8; i++) {
      set(6, i, i % 2 === 0);
      set(i, 6, i % 2 === 0);
    }

    // Módulo escuro fixo.
    set(n - 8, 8, 1);

    // Reserva áreas de formato.
    for (let i = 0; i <= 8; i++) {
      if (i !== 6) {
        fixo[8][i] = 1;
        fixo[i][8] = 1;
      }
    }
    for (let i = 0; i < 8; i++) fixo[8][n - 1 - i] = 1;
    for (let i = 0; i < 7; i++) fixo[n - 1 - i][8] = 1;

    return { n, m, fixo };
  }

  function escreverFormato(m, mask) {
    const n = m.length;
    const fmt = bitsFormato(mask);
    const bit = i => (fmt >> i) & 1;

    // Topo-esquerda: i = 14 (MSB) .. 0 (LSB).
    for (let i = 14; i >= 9; i--) m[8][14 - i] = bit(i);
    m[8][7] = bit(8);
    m[8][8] = bit(7);
    m[7][8] = bit(6);
    for (let i = 5; i >= 0; i--) m[i][8] = bit(i);

    // Dividido: inferior-esquerda (14..8) e superior-direita (7..0).
    for (let i = 14; i >= 8; i--) m[n - 1 - (14 - i)][8] = bit(i);
    for (let i = 7; i >= 0; i--) m[8][n - 8 + (7 - i)] = bit(i);
  }

  function preencherDados(m, fixo, stream) {
    const n = m.length;
    let bitIdx = 0;
    const totalBits = stream.length * 8;
    let subindo = true;
    for (let c = n - 1; c >= 1; c -= 2) {
      if (c === 6) c--;
      for (let i = 0; i < n; i++) {
        const r = subindo ? n - 1 - i : i;
        for (let dx = 0; dx < 2; dx++) {
          const cc = c - dx;
          if (fixo[r][cc]) continue;
          const v = bitIdx < totalBits ? ((stream[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1) : 0;
          m[r][cc] = v;
          bitIdx++;
        }
      }
      subindo = !subindo;
    }
  }

  function matriz(texto, mascaraFixa) {
    const bytes = new TextEncoder().encode(String(texto || ''));
    const info = VERSOES.find(v => v && bytes.length <= v.totalData - 2);
    if (!info) throw new Error('Texto longo demais para o QR Code.');
    const stream = intercalar(codificarDados(bytes, info), info);
    const base = montarBase(info);
    preencherDados(base.m, base.fixo, stream);

    const gerarCom = mask => {
      const m = base.m.map(row => row.slice());
      for (let r = 0; r < base.n; r++) {
        for (let c = 0; c < base.n; c++) {
          if (!base.fixo[r][c] && aplicarMascara(mask, r, c)) m[r][c] ^= 1;
        }
      }
      escreverFormato(m, mask);
      return m;
    };

    if (typeof mascaraFixa === 'number') return gerarCom(mascaraFixa & 7);
    let melhor = null;
    let menorPts = Infinity;
    for (let mask = 0; mask < 8; mask++) {
      const cand = gerarCom(mask);
      const pts = penalidade(cand);
      if (pts < menorPts) { menorPts = pts; melhor = cand; }
    }
    return melhor;
  }

  function svg(texto, { margem = 4, cor = '#1f2328', fundo = '#ffffff', tamanho = 0 } = {}) {
    const m = matriz(texto);
    const n = m.length;
    const total = n + margem * 2;
    let d = '';
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (m[r][c]) d += `M${c + margem} ${r + margem}h1v1h-1z`;
      }
    }
    const dim = tamanho ? ` width="${tamanho}" height="${tamanho}"` : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}"${dim} shape-rendering="crispEdges" role="img" aria-label="QR Code"><rect width="${total}" height="${total}" fill="${fundo}"/><path d="${d}" fill="${cor}"/></svg>`;
  }

  return { matriz, svg, bitsFormato };
});
