/*
 * Leitor mínimo de arquivos .zip no navegador (e no Node >= 20), sem dependências.
 *
 * Usado para aceitar diretamente o .zip baixado da Plataforma Lattes, sem obrigar quem usa
 * a descompactar antes. Lê o Central Directory (necessário porque o ZipOutputStream do CNPq
 * frequentemente usa Data Descriptor, deixando compressedSize = 0 no cabeçalho local) e
 * descomprime deflate-raw com DecompressionStream.
 */
(function (raiz, fabrica) {
  const I18n = raiz.I18n || (typeof require === 'function' ? require('./i18n.js') : null);
  const api = fabrica(I18n);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else raiz.Zip = api;
})(typeof self !== 'undefined' ? self : this, function (I18n) {
  'use strict';

  const _ = I18n ? I18n._ : s => s;

  if (I18n && I18n.registrar) {
    I18n.registrar({
      'Não encontrei nenhum arquivo .xml dentro deste .zip. Descompacte-o e confira o conteúdo.':
        'I could not find any .xml file inside this .zip. Unzip it and check its contents.',
      'Este navegador não consegue descompactar o .zip automaticamente. Descompacte-o e envie o arquivo .xml que está dentro.':
        'This browser cannot unzip the file automatically. Unzip it and upload the .xml file inside.',
      'Não consegui ler este arquivo .zip. Descompacte-o e envie o arquivo .xml que está dentro.':
        'Could not read this .zip file. Unzip it and upload the .xml file inside.',
    });
  }

  function erro(msg) {
    const e = new Error(_(msg));
    e.amigavel = true;
    return e;
  }

  function ehZip(bytes) {
    return bytes && bytes.length >= 4 &&
      bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04;
  }

  function listarCentral(bytes, dv) {
    // End of Central Directory (0x06054b50) fica nos últimos 65.557 bytes do arquivo.
    const min = Math.max(0, bytes.length - 65557);
    let eocd = -1;
    for (let i = bytes.length - 22; i >= min; i--) {
      if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) return null;
    const total = dv.getUint16(eocd + 10, true);
    let off = dv.getUint32(eocd + 16, true);
    const entradas = [];
    const dec = new TextDecoder('utf-8');
    for (let i = 0; i < total && off + 46 <= bytes.length; i++) {
      if (dv.getUint32(off, true) !== 0x02014b50) break;
      const flags = dv.getUint16(off + 8, true);
      const metodo = dv.getUint16(off + 10, true);
      const comp = dv.getUint32(off + 20, true);
      const orig = dv.getUint32(off + 24, true);
      const nomeLen = dv.getUint16(off + 28, true);
      const extraLen = dv.getUint16(off + 30, true);
      const comLen = dv.getUint16(off + 32, true);
      const localOff = dv.getUint32(off + 42, true);
      const nome = dec.decode(bytes.subarray(off + 46, off + 46 + nomeLen));
      entradas.push({ nome, flags, metodo, comp, orig, localOff });
      off += 46 + nomeLen + extraLen + comLen;
    }
    return entradas.length ? entradas : null;
  }

  function listarLocal(bytes, dv) {
    const entradas = [];
    const dec = new TextDecoder('utf-8');
    let off = 0;
    while (off + 30 <= bytes.length && dv.getUint32(off, true) === 0x04034b50) {
      const flags = dv.getUint16(off + 6, true);
      const metodo = dv.getUint16(off + 8, true);
      const comp = dv.getUint32(off + 18, true);
      const orig = dv.getUint32(off + 22, true);
      const nomeLen = dv.getUint16(off + 26, true);
      const extraLen = dv.getUint16(off + 28, true);
      const nome = dec.decode(bytes.subarray(off + 30, off + 30 + nomeLen));
      const dadosOff = off + 30 + nomeLen + extraLen;
      entradas.push({ nome, flags, metodo, comp, orig, localOff: off, dadosOff });
      if (comp === 0 && (flags & 0x08)) break; // Data Descriptor sem Central Directory: não dá para avançar com segurança
      off = dadosOff + comp;
    }
    return entradas;
  }

  async function descomprimirDeflateRaw(fatia) {
    if (typeof DecompressionStream !== 'function' || typeof Response !== 'function') {
      throw erro('Este navegador não consegue descompactar o .zip automaticamente. Descompacte-o e envie o arquivo .xml que está dentro.');
    }
    try {
      const ds = new DecompressionStream('deflate-raw');
      const escritor = ds.writable.getWriter();
      const saidaProm = new Response(ds.readable).arrayBuffer();
      await escritor.write(fatia);
      await escritor.close();
      return new Uint8Array(await saidaProm);
    } catch (e) {
      if (e && e.amigavel) throw e;
      throw erro('Não consegui ler este arquivo .zip. Descompacte-o e envie o arquivo .xml que está dentro.');
    }
  }

  async function extrairXml(buffer) {
    const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
    if (!ehZip(bytes)) {
      throw erro('Não consegui ler este arquivo .zip. Descompacte-o e envie o arquivo .xml que está dentro.');
    }
    const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const entradas = (listarCentral(bytes, dv) || listarLocal(bytes, dv))
      .filter(e => e.nome && !e.nome.endsWith('/') && !/(^|\/)__MACOSX\//.test(e.nome));
    const alvo = entradas.find(e => /\.xml$/i.test(e.nome)) || (entradas.length === 1 ? entradas[0] : null);
    if (!alvo) {
      throw erro('Não encontrei nenhum arquivo .xml dentro deste .zip. Descompacte-o e confira o conteúdo.');
    }
    let dadosOff = alvo.dadosOff;
    if (dadosOff == null) {
      if (alvo.localOff + 30 > bytes.length || dv.getUint32(alvo.localOff, true) !== 0x04034b50) {
        throw erro('Não consegui ler este arquivo .zip. Descompacte-o e envie o arquivo .xml que está dentro.');
      }
      const nomeLen = dv.getUint16(alvo.localOff + 26, true);
      const extraLen = dv.getUint16(alvo.localOff + 28, true);
      dadosOff = alvo.localOff + 30 + nomeLen + extraLen;
    }
    const fim = dadosOff + alvo.comp;
    if (fim > bytes.length) {
      throw erro('Não consegui ler este arquivo .zip. Descompacte-o e envie o arquivo .xml que está dentro.');
    }
    const fatia = bytes.subarray(dadosOff, fim);
    if (alvo.metodo === 0) return fatia.slice();
    if (alvo.metodo === 8) return descomprimirDeflateRaw(fatia);
    throw erro('Não consegui ler este arquivo .zip. Descompacte-o e envie o arquivo .xml que está dentro.');
  }

  return { ehZip, extrairXml };
});
