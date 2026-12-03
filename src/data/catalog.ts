import type { Locale } from '../config/site';
import produtosPt from './produtos.json';
import galeriaPt from './galeria.json';

export interface Produto {
  id: string;
  titulo: string;
  categoria: string;
  subcategoria?: string;
  preco: string;
  avisoClube: string;
  imagem: string;
  corFundoPastel: string;
  whatsappMsg: string;
}

export interface GaleriaFoto {
  src: string;
  alt: string;
}

export interface GaleriaCategoria {
  titulo: string;
  aba: string;
  whatsappMsg: string;
  fotos: GaleriaFoto[];
}

export type GaleriaMap = Record<string, GaleriaCategoria>;

interface ProdutoJaTranslation {
  titulo: string;
  subcategoria: string;
  preco: string;
  avisoClube: string;
  whatsappMsg: string;
}

const PRODUTOS_JA: Record<string, ProdutoJaTranslation> = {
  'cadernos-personalizados': {
    titulo: 'オーダーメイド・名入れノート',
    subcategoria: 'ノート',
    preco: 'お見積り',
    avisoClube: '✨ クラブ会員様：この商品も15% OFF',
    whatsappMsg:
      'こんにちは！Mania da Arteのサイトでオーダーメイド・名入れノートを拝見しました。クラブ会員の15%割引での制作について相談したいです。',
  },
  'caderno-versiculos-afetivos': {
    titulo: 'メッセージ＆メモリアルノート',
    subcategoria: 'ノート',
    preco: 'お見積り',
    avisoClube: '✨ クラブ会員様：この商品も15% OFF',
    whatsappMsg:
      'こんにちは！サイトでメッセージ＆メモリアルノートを拝見しました。オーダー制作についてご相談させてください。',
  },
  'agendas-planners-anuais': {
    titulo: 'オリジナル手帳＆プランナー',
    subcategoria: '手帳',
    preco: 'お見積り',
    avisoClube: '✨ クラブ会員様：この商品も15% OFF',
    whatsappMsg:
      'こんにちは！お名前やロゴ入りのオリジナル手帳・プランナーのオーダー制作について相談したいです。',
  },
  'topo-bolo-mesversario-cha': {
    titulo: '月齢フォト＆ベビーシャワー用ケーキトッパー',
    subcategoria: 'ケーキトッパー',
    preco: 'お見積り',
    avisoClube: '✨ クラブ会員様：この商品も15% OFF',
    whatsappMsg:
      'こんにちは！月齢フォト・ベビーシャワー用のケーキトッパーのお見積りをお願いしたいです。',
  },
  'topo-bolo-3d-flores': {
    titulo: 'ペーパーフラワー3Dケーキトッパー',
    subcategoria: 'ケーキトッパー',
    preco: 'お見積り',
    avisoClube: '✨ クラブ会員様：この商品も15% OFF',
    whatsappMsg:
      'こんにちは！ペーパーフラワーを使った3Dケーキトッパーのオーダーについて相談したいです。',
  },
  'topo-bolo-camadas-tematico': {
    titulo: '立体レイヤー・テーマ別ケーキトッパー',
    subcategoria: 'ケーキトッパー',
    preco: 'お見積り',
    avisoClube: '✨ クラブ会員様：この商品も15% OFF',
    whatsappMsg:
      'こんにちは！ご希望のテーマに合わせた立体レイヤー・ケーキトッパーのお見積りをお願いしたいです。',
  },
  'kit-festa-completo': {
    titulo: 'パーティーセット（テーブル装飾＋トッパー）',
    subcategoria: 'パーティーセット',
    preco: 'お見積り',
    avisoClube: '✨ クラブ会員様：この商品も15% OFF',
    whatsappMsg:
      'こんにちは！パーティーセット（テーブル装飾＋ケーキトッパー）の料金やデザインテーマについて相談したいです。',
  },
  'caixinhas-milk-lembrancinhas': {
    titulo: '名入れミルクボックス＆プチギフト箱',
    subcategoria: 'ギフト箱',
    preco: 'お見積り',
    avisoClube: '✨ クラブ会員様：この商品も15% OFF',
    whatsappMsg:
      'こんにちは！サイトで名入れミルクボックスを拝見しました。パーティー・お祝い用のお見積りをお願いしたいです。',
  },
  'caixas-tematicas-laco': {
    titulo: 'サテンリボン付きギフトボックス',
    subcategoria: 'ギフト箱',
    preco: 'お見積り',
    avisoClube: '✨ クラブ会員様：この商品も15% OFF',
    whatsappMsg:
      'こんにちは！プチギフト・お返し用のサテンリボン付きギフトボックスのオーダーについて相談したいです。',
  },
  'cartao-visita-qrcode': {
    titulo: 'QRコード付き名刺＆ショップカード',
    subcategoria: 'カード',
    preco: 'お見積り',
    avisoClube: '✨ クラブ会員様：この商品も15% OFF',
    whatsappMsg:
      'こんにちは！お店・事業用のQRコード付き名刺やショップカード（ポイントカード）の制作について相談したいです。',
  },
  'etiquetas-adesivas-negocios': {
    titulo: 'オリジナルロゴ・お名前シール',
    subcategoria: 'シール',
    preco: 'お見積り',
    avisoClube: '✨ クラブ会員様：この商品も15% OFF',
    whatsappMsg:
      'こんにちは！商品パッケージやギフトに使えるオリジナルロゴシールの制作をお見積りいただきたいです。',
  },
  'tags-papelaria-eventos': {
    titulo: 'ハトメ付きサンキュータグ＆イベント用紙小物',
    subcategoria: 'タグ',
    preco: 'お見積り',
    avisoClube: '✨ クラブ会員様：この商品も15% OFF',
    whatsappMsg:
      'こんにちは！ハトメ付きサンキュータグやイベント用紙小物のオーダー制作について相談したいです。',
  },
};

const GALERIA_JA_META: Record<
  string,
  { titulo: string; aba: string; whatsappMsg: string }
> = {
  cadernos: {
    titulo: 'ノート・手帳＆プランナー',
    aba: 'ノート・手帳',
    whatsappMsg:
      'こんにちは！サイトのノート・手帳ギャラリーを拝見し、オーダー制作について相談したくご連絡いたしました。',
  },
  topos: {
    titulo: '立体レイヤー＆3Dケーキトッパー',
    aba: 'ケーキトッパー',
    whatsappMsg:
      'こんにちは！サイトのケーキトッパーギャラリーを拝見し、オーダーのお見積りについて相談したくご連絡いたしました。',
  },
  festas: {
    titulo: 'パーティーセット・ギフトボックス',
    aba: 'パーティー・ギフト箱',
    whatsappMsg:
      'こんにちは！サイトのパーティーセット・ギフトボックスのギャラリーを拝見し、制作について相談したくご連絡いたしました。',
  },
  corporativo: {
    titulo: '名刺・タグ・オリジナルシール',
    aba: '名刺・タグ・シール',
    whatsappMsg:
      'こんにちは！サイトの名刺・ショップカード・シールのギャラリーを拝見し、制作のお見積りをお願いしたくご連絡いたしました。',
  },
  sazonais: {
    titulo: '季節限定コレクション（クリスマス・イースター等）',
    aba: '季節コレクション',
    whatsappMsg:
      'こんにちは！サイトの季節限定コレクションを拝見し、現在オーダー可能なデザインについて相談したくご連絡いたしました。',
  },
};

export function getProducts(locale: Locale): Produto[] {
  const list = produtosPt as Produto[];
  if (locale === 'pt') {
    return list;
  }

  return list.map((item) => {
    const ja = PRODUTOS_JA[item.id];
    if (!ja) return item;
    return {
      ...item,
      titulo: ja.titulo,
      subcategoria: ja.subcategoria,
      preco: ja.preco,
      avisoClube: ja.avisoClube,
      whatsappMsg: ja.whatsappMsg,
    };
  });
}

export function getGallery(locale: Locale): GaleriaMap {
  const raw = galeriaPt as GaleriaMap;
  if (locale === 'pt') {
    return raw;
  }

  const translated: GaleriaMap = {};
  for (const [key, cat] of Object.entries(raw)) {
    const meta = GALERIA_JA_META[key];
    if (!meta) {
      translated[key] = cat;
      continue;
    }

    translated[key] = {
      titulo: meta.titulo,
      aba: meta.aba,
      whatsappMsg: meta.whatsappMsg,
      fotos: cat.fotos.map((foto, idx) => ({
        src: foto.src,
        alt: `${meta.titulo} - 制作事例 ${idx + 1}`,
      })),
    };
  }

  return translated;
}
