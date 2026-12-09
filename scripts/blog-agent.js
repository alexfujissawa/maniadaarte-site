import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { execSync } from 'child_process';

/**
 * 🤖 AGENTE DE CONTEÚDO DO BLOG — MANIA DA ARTE JAPÃO
 *
 * Recursos:
 *  - Seleção de temas sem repetição de slug
 *  - Pipeline de 3 níveis para fotos 100% REAIS e ÚNICAS (nunca repete imagens nem usa imagens de IA):
 *      1. Pool local pré-curado em scripts/image-registry.json
 *      2. Pexels API oficial (quando PEXELS_API_KEY estiver configurada)
 *      3. Openverse (StockSnap / WordPress Photo Directory / Flickr) + Wikimedia Commons API (sem chave)
 *  - Deduplicação dupla por caminho/ID de origem e hash SHA-256
 *  - Trava rígida: aborta com erro se nenhuma foto real inédita for encontrada
 *  - Sem imagem duplicada dentro do corpo Markdown (a capa já é exibida no cabeçalho)
 */

const REGISTRY_PATH = path.resolve('./scripts/image-registry.json');
const BLOG_DIR = path.resolve('./src/content/blog');
const BLOG_IMAGES_DIR = path.resolve('./public/images/blog');
const PUBLIC_DIR = path.resolve('./public');
const USER_AGENT = 'ManiaDaArteBlogBot/2.0 (https://maniadaarte.digital; contato@maniadaarte.digital)';

const LEGACY_BLOCKED_IMAGES = [
  '/images/caderno-agenda-japao.jpg',
  '/images/cartao-visita-meishi-japao.jpg',
  '/images/festas-infantis-japao.jpg',
  '/images/lembrancinha-maternidade-japao.jpg',
  '/images/topo-bolo-3d-japao.jpg',
  '/images/caderno-mania.png',
  '/images/cartao-visita-mania.png',
  '/images/lembrancinha-mania.png',
  '/images/topo-bolo-mania.png',
  '/images/logo-mania.jpg',
  '/images/logo-mania.png'
];

const BLOCKED_PHOTO_RE = /\b(ai[- ]generated|midjourney|dall-?e|stable diffusion|generated|render|3d|vector|clipart|illustration|drawing|sketch|cartoon|locomotive|engine|steam|190\d|191\d|192\d|193\d|194\d|195\d|196\d|197\d|18\d\d|postcard|closing down|war|military|logo|icon|diagram|screenshot|laptop|macbook|computer|keyboard|iphone|smartphone|tablet|code|seo|website|sympathy|altered reality)\b/i;

const clichesProibidos = [
  /em resumo/i,
  /otimizar recursos/i,
  /mergulhe conosco/i,
  /no cenário atual/i,
  /no mundo de hoje/i,
  /em suma/i
];

const bancoTemas = [
  {
    titulo: 'Lembrancinhas de Maternidade no Japão: Como Celebrar a Chegada do Bebê com Doçura',
    descricao: 'Inspirações delicadas de mimos, caixas personalizadas e tags para agradecer visitas e colegas de trabalho na chegada do seu bebê no Japão.',
    categoria: 'lembrancinhas',
    corFundoPastel: 'bg-[#F3E5E8]',
    tags: ['maternidade', 'lembrancinhas', 'bebê no japão', 'família'],
    buscaFoto: ['gift box wrapping ribbon', 'pastel gift box'],
    secoes: [
      {
        subtitulo: 'A tradição do carinho e os mimos no Japão',
        conteudo: 'No Japão, a celebração do nascimento é cercada de afeto e respeito. O costume de presentear quem torceu pela família ganha um toque ainda mais especial com a papelaria personalizada em português e japonês.'
      },
      {
        subtitulo: 'O que colocar nas caixinhas de lembrança?',
        conteudo: 'Mini sabonetes perfumados, chaveiros afetivos, doces artesanais brasileiros (brigadeiro gourmet ou bem-nascidos) e cartões com a foto e data de nascimento do bebê são os queridinhos das mamães no Japão.'
      },
      {
        subtitulo: 'Envio seguro e montagem prática',
        conteudo: 'Sabemos que os primeiros dias pós-parto são intensos. Por isso, na Mania da Arte enviamos todas as caixinhas já vincadas, coladas e prontas para entrega, com laços em fita de cetim impecáveis.'
      }
    ]
  },
  {
    titulo: 'Festas Infantis no Japão: Como Fazer uma Comemoração Encantadora e Compacta',
    descricao: 'Dicas de etiquetas personalizadas, topos de bolo temáticos e lembrancinhas compactas para comemorações escolares no Hoikuen e Shougakkou.',
    categoria: 'festas-infantis',
    corFundoPastel: 'bg-[#FCF0E3]',
    tags: ['festas infantis', 'hoikuen', 'shougakkou', 'aniversário no japão'],
    buscaFoto: ['birthday party table', 'cupcake celebration'],
    secoes: [
      {
        subtitulo: 'Comemorações compactas e charmosas',
        conteudo: 'As regras das escolas e apartamentos no Japão valorizam praticidade. Criamos lembrancinhas no tamanho ideal para as mochilas das crianças, sem exageros e com acabamento apaixonante.'
      },
      {
        subtitulo: 'Etiquetas personalizadas resistentes',
        conteudo: 'Identificar garrafinhas térmicas, estojos e cadernos com o nome da criança em Katakana e alfabeto romano evita extravios e dá um toque de carinho à rotina escolar.'
      },
      {
        subtitulo: 'Topos de bolo com o personagem do coração',
        conteudo: 'Anime favorito, tema de princesas ou bichinhos fofos: transformamos o bolo caseiro de domingo em um cenário de festa profissional cheio de amor.'
      }
    ]
  },
  {
    titulo: 'Topos de Bolo em Camadas 3D: A Magia das Cores e Texturas no Japão',
    descricao: 'Como valorizar qualquer comemoração no Japão com esculturas de papel personalizadas com nome, idade e papéis especiais importados.',
    categoria: 'topos-de-bolo',
    corFundoPastel: 'bg-[#FCF0E3]',
    tags: ['topos de bolo', 'papercraft', 'aniversário', 'confeitaria japão'],
    buscaFoto: ['birthday cake candles', 'decorated birthday cake'],
    secoes: [
      {
        subtitulo: 'Escultura de papel que vira lembrança',
        conteudo: 'Ao contrário de impressões planas comuns, nossos topos usam papéis especiais com relevo, glitter que não solta pó e foil metálico, criando um efeito tridimensional deslumbrante nas fotos.'
      },
      {
        subtitulo: 'Hastes seguras e higiênicas',
        conteudo: 'Utilizamos hastes transparentes ou bambu tratado para sustentação perfeita, sem risco de tombar ou comprometer o bolo.'
      }
    ]
  },
  {
    titulo: 'Presentes Afetivos no Japão: Cadernos e Agendas Feitos para Durar',
    descricao: 'Surpreenda quem você ama no Japão com presentes personalizados com frases especiais, capa dura e laminação fosca premium.',
    categoria: 'presentes-afetivos',
    corFundoPastel: 'bg-[#F3E5E8]',
    tags: ['presentes afetivos', 'agendas', 'mimos no japão', 'amizade'],
    buscaFoto: ['notebook journal desk', 'stationery shop notebooks'],
    secoes: [
      {
        subtitulo: 'O valor de um presente personalizado',
        conteudo: 'Quem mora longe da família valoriza profundamente um presente pensado exclusivamente para si. Uma agenda com seu nome e detalhes escolhidos a dedo aquece o coração.'
      },
      {
        subtitulo: 'Embalagem protetora para presente',
        conteudo: 'Cada pedido sai do nosso ateliê envolto em papel de seda, com cheirinho suave e tag de agradecimento pronta para presentear.'
      }
    ]
  },
  {
    titulo: 'Dicas de Decoração: Como Montar uma Mesa de Aniversário Linda em Casa no Japão',
    descricao: 'Truques práticos para harmonizar painéis de papel, caixas pirâmide e suporte de doces no espaço do seu apartamento japonês.',
    categoria: 'dicas-de-decoracao',
    corFundoPastel: 'bg-[#F5EFF6]',
    tags: ['decoração', 'apartamento no japão', 'festa em casa', 'dicas'],
    buscaFoto: ['party table flowers pastel', 'birthday table decoration'],
    secoes: [
      {
        subtitulo: 'Aproveitando a luz natural e espaços compactos',
        conteudo: 'Posicionar a mesinha do bolo perto da janela e utilizar alturas diferentes com caixas personalizadas cria profundidade perfeita para fotos inesquecíveis.'
      },
      {
        subtitulo: 'Cores pastéis que transmitem aconchego',
        conteudo: 'Tons pastéis suaves como rosa blush, pêssego e menta trazem a delicadeza perfeita sem sobrecarregar o ambiente visualmente.'
      }
    ]
  },
  {
    titulo: 'Chá Revelação e Chá de Bebê no Japão: Detalhes Encantadores para Celebrar a Família',
    descricao: 'Como preparar uma mesa de chá revelação intimista e inesquecível no Japão com caixinhas interativas e topos de bolo personalizados.',
    categoria: 'lembrancinhas',
    corFundoPastel: 'bg-[#F3E5E8]',
    tags: ['chá revelação', 'chá de bebê', 'maternidade japão', 'família'],
    buscaFoto: ['gift box ribbon', 'pastel gift wrap'],
    secoes: [
      {
        subtitulo: 'A emoção de reunir amigos próximos',
        conteudo: 'Mesmo longe do Brasil, o chá revelação no Japão é um dos momentos mais doces. Caixinhas com confetes e fitas duplas criam o suspense ideal para o grande anúncio.'
      },
      {
        subtitulo: 'Paleta de cores elegante e atemporal',
        conteudo: 'Combinamos o rosa clássico e o azul sereno com tons neutros como areia e dourado, garantindo sofisticação às lembrancinhas.'
      }
    ]
  },
  {
    titulo: 'Batizado e Primeira Comunhão no Japão: Lembrancinhas que Eternizam a Fé',
    descricao: 'Marcadores de página, mini livretos de oração e caixas anjinho para momentos de fé e bênção com a comunidade brasileira no Japão.',
    categoria: 'presentes-afetivos',
    corFundoPastel: 'bg-[#FCF0E3]',
    tags: ['batizado no japão', 'primeira comunhão', 'fé', 'lembrancinhas'],
    buscaFoto: ['handmade paper envelope', 'gift wrapping ribbon'],
    secoes: [
      {
        subtitulo: 'Mimos delicados e cheios de significado',
        conteudo: 'O batizado nas igrejas e paróquias brasileiras no Japão pede lembranças serenas. Papéis texturizados em linho e cortes em formato de anjinhos transmitem a pureza da data.'
      },
      {
        subtitulo: 'Padrinhos e avós no Brasil e no Japão',
        conteudo: 'Criamos caixas com fotos e mensagens especiais para enviar aos familiares no Brasil ou entregar em mãos aos padrinhos aqui no Japão.'
      }
    ]
  },
  {
    titulo: 'Agendas de Turnos no Japão: Como Organizar Folgas, Turnos Noturnos e Família',
    descricao: 'O planner perfeito para quem trabalha em turnos alternados (Koutai) nas fábricas do Japão e quer manter o tempo com a família protegido.',
    categoria: 'rotina',
    corFundoPastel: 'bg-[#E2ECE9]',
    tags: ['turnos no japão', 'koutai', 'rotina', 'planner'],
    buscaFoto: ['open notebook pen desk', 'planner journal writing'],
    secoes: [
      {
        subtitulo: 'Dominando os turnos diurnos e noturnos',
        conteudo: 'Alternar semanas de dia e noite é desafiador para o corpo e para o convívio. Codificar os turnos por cores em um planner físico traz clareza imediata para toda a casa.'
      },
      {
        subtitulo: 'Planejamento dos feriados longos',
        conteudo: 'Programe suas viagens de Golden Week, Obon e Oshougatsu com antecedência, reservando dias de descanso real com quem você ama.'
      }
    ]
  },
  {
    titulo: 'Papelarias Tradicionais no Japão: O Encanto do Papel Artesanal e da Escrita à Mão',
    descricao: 'Descubra como a cultura japonesa da papelaria (Bungu) inspira nossos cadernos, papéis especiais e embalagens afetivas feitas sob medida.',
    categoria: 'presentes-afetivos',
    corFundoPastel: 'bg-[#F3E5E8]',
    tags: ['papelaria no japão', 'bungu', 'washi', 'papel artesanal'],
    buscaFoto: ['Stationery Japan shop', 'Japanese stationery store'],
    secoes: [
      {
        subtitulo: 'A paixão japonesa pelos detalhes no papel',
        conteudo: 'Quem visita uma papelaria real no Japão se encanta com a organização das prateleiras, a textura dos papéis washi e o cuidado com cada envelope e caneta.'
      },
      {
        subtitulo: 'Unindo a delicadeza japonesa ao afeto brasileiro',
        conteudo: 'Na Mania da Arte combinamos papéis japoneses selecionados com o calor das comemorações brasileiras, criando peças exclusivas que acolhem quem mora longe de casa.'
      }
    ]
  },
  {
    titulo: 'Volta às Aulas no Japão (Nyugakushiki): Etiquetas e Cadernos que Facilitam a Rotina',
    descricao: 'Prepare a mochila escolar para o Hoikuen, Youchien ou Shougakkou com etiquetas resistentes e cadernos identificados em português e japonês.',
    categoria: 'rotina',
    corFundoPastel: 'bg-[#FCF0E3]',
    tags: ['volta às aulas', 'nyugakushiki', 'etiquetas escolares', 'japão'],
    buscaFoto: ['notebook pencil sharpener', 'stationery items desk'],
    secoes: [
      {
        subtitulo: 'Lista escolar organizada sem estresse',
        conteudo: 'No início do ano letivo japonês em abril, praticamente tudo precisa levar o nome da criança. Etiquetas à prova d’água facilitam identificar garrafinhas, potes de obentou e estojos.'
      },
      {
        subtitulo: 'Cadernos e agendas para recados da escola',
        conteudo: 'Tenha um caderno exclusivo para acompanhar o Renrakuchou, datas de passeios e reuniões escolares sem perder nenhum bilhete importante.'
      }
    ]
  },
  {
    titulo: 'Papelaria Afetiva para Confeiteiras no Japão: Tags, Caixas e Adesivos que Encantam',
    descricao: 'Como transformar a entrega de bolos, brigadeiros e doces artesanais no Japão com embalagens personalizadas e identidade visual marcante.',
    categoria: 'corporativo',
    corFundoPastel: 'bg-[#E2ECE9]',
    tags: ['confeitaria no japão', 'embalagens', 'tags personalizadas', 'empreendedorismo'],
    buscaFoto: ['gift box packaging', 'cupcakes celebration table'],
    secoes: [
      {
        subtitulo: 'A primeira mordida começa na embalagem',
        conteudo: 'Quando sua cliente recebe uma caixa de doces com fita coordenada, adesivo da sua marca e tag de agradecimento em português e japonês, o valor percebido do seu trabalho multiplica.'
      },
      {
        subtitulo: 'Kits práticos sob encomenda',
        conteudo: 'Produzimos adesivos de fechamento, cartões de instrução de conservação e mini topos prontos para facilitar sua produção nos fins de semana de pico.'
      }
    ]
  },
  {
    titulo: 'Álbum de Memórias e Scrapbook no Japão: Guardando a História da Família no Papel',
    descricao: 'Ideias simples para imprimir fotos, bilhetes de trem e recordações de passeios pelo Japão em cadernos artesanais cheios de afeto.',
    categoria: 'presentes-afetivos',
    corFundoPastel: 'bg-[#F5EFF6]',
    tags: ['scrapbook', 'memórias', 'família no japão', 'álbum artesanal'],
    buscaFoto: ['paper craft workshop', 'washi paper craft'],
    secoes: [
      {
        subtitulo: 'Tirando as lembranças da tela do celular',
        conteudo: 'Fotos de piqueniques na florada da sakura ou do primeiro dia de aula merecem sair da galeria digital e ganhar páginas especiais com colagens e anotações à mão.'
      },
      {
        subtitulo: 'Capa personalizada com o nome da família',
        conteudo: 'Nossos álbuns em papel de alta gramatura permitem escrever mensagens, colar ingressos e criar um tesouro que atravessa gerações.'
      }
    ]
  },
  {
    titulo: 'Embrulhos Artesanais e Cartões de Agradecimento (Orei) para Presentear no Japão',
    descricao: 'Aprenda a escolher papéis, fitas e mensagens carinhosas seguindo a etiqueta de gentileza japonesa com um toque brasileiro.',
    categoria: 'lembrancinhas',
    corFundoPastel: 'bg-[#F3E5E8]',
    tags: ['orei', 'embrulhos', 'presentes no japão', 'etiqueta'],
    buscaFoto: ['gift wrapping ribbon', 'craft gift wrap'],
    secoes: [
      {
        subtitulo: 'O gesto de agradecer com elegância',
        conteudo: 'Seja para vizinhos do prédio, professoras do Hoikuen ou colegas de equipe, entregar um mimo bem embalado acompanhado de um pequeno cartão demonstra cuidado genuíno.'
      },
      {
        subtitulo: 'Tags bilingues prontas para encantar',
        conteudo: 'Personalizamos cartõezinhos em português e japonês para você agradecer em qualquer ocasião sem preocupações.'
      }
    ]
  },
  {
    titulo: 'Topos de Bolo para Mesversário no Japão: Registrando Cada Mês do Bebê',
    descricao: 'Inspirações práticas para criar uma sequência fotográfica inesquecível do 1º ao 12º mês do seu bebê com bolos pequenos e papelaria artesanal.',
    categoria: 'topos-de-bolo',
    corFundoPastel: 'bg-[#FCF0E3]',
    tags: ['mesversário', 'bebê no japão', 'topo de bolo', 'fotografia'],
    buscaFoto: ['birthday cake floral', 'cake topper party'],
    secoes: [
      {
        subtitulo: 'Um tema novo para cada mês de descobertas',
        conteudo: 'No Japão, bolos individuais ou de 15cm são fáceis de encontrar nas docerias locais. Com um topo de bolo artesanal personalizado, cada mesversário ganha cenário único.'
      },
      {
        subtitulo: 'Guarde os topos como recordação do primeiro ano',
        conteudo: 'Por serem feitos com papéis firmes em camadas, você pode guardar os topos numerados na caixa de memórias do bebê após a comemoração.'
      }
    ]
  },
  {
    titulo: 'Planejamento Financeiro da Família no Japão: Cadernos de Controle e Metas Reais',
    descricao: 'Como usar um caderno físico organizado para acompanhar orçamento doméstico, remessas e objetivos de viagem ou casa própria no Japão.',
    categoria: 'rotina',
    corFundoPastel: 'bg-[#E2ECE9]',
    tags: ['finanças pessoais', 'kakeibo', 'rotina no japão', 'caderno'],
    buscaFoto: ['notebook writing pen', 'hardcover journal desk'],
    secoes: [
      {
        subtitulo: 'A sabedoria do Kakeibo no dia a dia',
        conteudo: 'O tradicional método japonês de caderno de contas ajuda a visualizar para onde vai cada iene do mês, trazendo serenidade para as decisões da família.'
      },
      {
        subtitulo: 'Personalização que motiva a manter o hábito',
        conteudo: 'Escolher um caderno bonito, com divisórias claras para despesas fixas, mercado e reservas de emergência, torna a revisão semanal muito mais leve.'
      }
    ]
  },
  {
    titulo: 'Origami, Papel Washi e Detalhes Manuais que Transformam Festas Intimistas',
    descricao: 'Como incorporar dobraduras tradicionais e texturas de papel artesanal japonês na decoração de mesas comemorativas e lembrancinhas.',
    categoria: 'dicas-de-decoracao',
    corFundoPastel: 'bg-[#F5EFF6]',
    tags: ['origami', 'washi', 'decoração afetiva', 'artesanato'],
    buscaFoto: ['origami paper cranes', 'origami craft paper'],
    secoes: [
      {
        subtitulo: 'O simbolismo do papel dobrado à mão',
        conteudo: 'Um tsuru em papel estampado ou um detalhe em papel washi trazem paz, bons votos e personalidade imediata para centros de mesa e caixas de presente.'
      },
      {
        subtitulo: 'Harmonia entre tradição e modernidade',
        conteudo: 'Misturar papéis estampados japoneses com cores pastéis suaves cria um visual leve, contemporâneo e cheio de significado.'
      }
    ]
  }
];

const fallbackTemasDinamicos = [
  {
    titulo: 'Estação das Flores (Sakura) no Japão: Ideias de Papelaria para Piqueniques e Festas',
    descricao: 'Inspirações em tons rosados e lavanda para celebrar a primavera no Japão com embalagens, tags e lembranças cheias de leveza.',
    categoria: 'dicas-de-decoracao',
    corFundoPastel: 'bg-[#F3E5E8]',
    tags: ['sakura', 'primavera no japão', 'papelaria afetiva', 'decoração'],
    buscaFoto: ['stationery notebook pink', 'floral gift paper']
  },
  {
    titulo: 'Dia das Mães no Japão: Presentes Personalizados com Escrita à Mão e Afeto',
    descricao: 'Ideias de agendas, cadernos e cartões artesanais para emocionar mães e avós no Japão ou enviar lembranças especiais.',
    categoria: 'presentes-afetivos',
    corFundoPastel: 'bg-[#F3E5E8]',
    tags: ['dia das mães', 'presentes afetivos', 'japão', 'agendas'],
    buscaFoto: ['handmade paper flower', 'journal pen gift']
  },
  {
    titulo: 'Festas de Fim de Ano no Japão: Lembrancinhas e Cartões para Amigos e Clientes',
    descricao: 'Como preparar mimos de agradecimento e cartões especiais para encerrar o ano no Japão com gratidão e capricho.',
    categoria: 'lembrancinhas',
    corFundoPastel: 'bg-[#FCF0E3]',
    tags: ['fim de ano', 'lembrancinhas', 'cartões', 'japão'],
    buscaFoto: ['craft gift wrap ribbon', 'holiday gift boxes']
  },
  {
    titulo: 'Identidade Impressa para Pequenos Negócios Brasileiros no Japão',
    descricao: 'Cartões de visita, tags de agradecimento e papelaria sob medida para destacar atendimentos presenciais e entregas no Japão.',
    categoria: 'corporativo',
    corFundoPastel: 'bg-[#E2ECE9]',
    tags: ['empreendedorismo', 'meishi', 'papelaria corporativa', 'japão'],
    buscaFoto: ['stationery shop display', 'notebook pen desk']
  },
  {
    titulo: 'Organização Semanal no Japão: Como Criar uma Rotina Leve no Papel',
    descricao: 'Dicas práticas de planejamento físico para equilibrar trabalho, casa e lazer sem depender apenas da tela do celular.',
    categoria: 'rotina',
    corFundoPastel: 'bg-[#E2ECE9]',
    tags: ['organização', 'rotina', 'planner', 'japão'],
    buscaFoto: ['open notebook desk', 'stationery table pens']
  },
  {
    titulo: 'Aniversários em Apartamento no Japão: Mesa Posta Criativa com Papelaria 3D',
    descricao: 'Como montar uma mesa aconchegante e fotogênica em espaços compactos usando caixinhas, bandeirolas e topos de bolo.',
    categoria: 'festas-infantis',
    corFundoPastel: 'bg-[#FCF0E3]',
    tags: ['aniversário', 'apartamento no japão', 'festas infantis', 'papercraft'],
    buscaFoto: ['birthday cake celebration', 'party table decorations']
  }
];

function slugify(text) {
  return text
    .toString()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9 ]/g, '')
    .replace(/\s+/g, '-');
}

function sha256Buffer(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function stripHtml(str) {
  return String(str || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
}

function validarTomDeVoz(texto) {
  for (const regex of clichesProibidos) {
    if (regex.test(texto)) {
      texto = texto.replace(regex, '');
    }
  }
  return texto;
}

function lerRegistro() {
  if (!fs.existsSync(REGISTRY_PATH)) {
    return { used: [], pool: [] };
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf8'));
    return {
      used: Array.isArray(parsed.used) ? parsed.used : [],
      pool: Array.isArray(parsed.pool) ? parsed.pool : []
    };
  } catch {
    return { used: [], pool: [] };
  }
}

function salvarRegistro(registry) {
  fs.mkdirSync(path.dirname(REGISTRY_PATH), { recursive: true });
  fs.writeFileSync(REGISTRY_PATH, JSON.stringify(registry, null, 2) + '\n', 'utf8');
}

function carregarHistoricoImagens(registry) {
  const usedPaths = new Set();
  const blockedPaths = new Set(LEGACY_BLOCKED_IMAGES);
  const usedHashes = new Set();
  const usedSourceIds = new Set();
  const usedUrls = new Set();

  for (const imgPath of LEGACY_BLOCKED_IMAGES) {
    const abs = path.join(PUBLIC_DIR, imgPath.replace(/^\//, ''));
    if (fs.existsSync(abs)) {
      usedHashes.add(sha256Buffer(fs.readFileSync(abs)));
    }
  }

  for (const item of registry.used) {
    if (item.file) usedPaths.add(item.file);
    if (item.sha256) usedHashes.add(item.sha256);
    if (item.source && item.sourceId) usedSourceIds.add(`${item.source}:${item.sourceId}`);
    if (item.sourceUrl) usedUrls.add(item.sourceUrl);
  }

  if (fs.existsSync(BLOG_DIR)) {
    const files = fs.readdirSync(BLOG_DIR).filter((f) => f.endsWith('.md'));
    for (const file of files) {
      const content = fs.readFileSync(path.join(BLOG_DIR, file), 'utf8');
      const fmMatch = content.match(/imagem:\s*["']([^"']+)["']/i);
      if (fmMatch && fmMatch[1]) {
        const imgPath = fmMatch[1].trim();
        usedPaths.add(imgPath);
        const abs = path.join(PUBLIC_DIR, imgPath.replace(/^\//, ''));
        if (fs.existsSync(abs)) {
          usedHashes.add(sha256Buffer(fs.readFileSync(abs)));
        }
      }
      const inlineMatches = content.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g);
      for (const m of inlineMatches) {
        const imgPath = m[1].trim();
        usedPaths.add(imgPath);
        if (imgPath.startsWith('/')) {
          const abs = path.join(PUBLIC_DIR, imgPath.replace(/^\//, ''));
          if (fs.existsSync(abs)) {
            usedHashes.add(sha256Buffer(fs.readFileSync(abs)));
          }
        }
      }
    }
  }

  return { usedPaths, blockedPaths, usedHashes, usedSourceIds, usedUrls };
}

function isJpegBuffer(buf) {
  return buf.length >= 20000 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
}

async function baixarEValidarJpeg(url, historico) {
  const res = await fetch(url, {
    headers: { 'User-Agent': USER_AGENT },
    redirect: 'follow',
    signal: AbortSignal.timeout(15000)
  });
  if (!res.ok) return null;
  const buf = Buffer.from(await res.arrayBuffer());
  if (!isJpegBuffer(buf)) return null;
  const sha256 = sha256Buffer(buf);
  if (historico.usedHashes.has(sha256)) return null;
  return { buf, sha256 };
}

function tentarPoolCurado(tema, slug, registry, historico, dryRun) {
  const candidates = [
    ...registry.pool.filter((entry) => Array.isArray(entry.categories) && entry.categories.includes(tema.categoria)),
    ...registry.pool.filter((entry) => !Array.isArray(entry.categories) || !entry.categories.includes(tema.categoria))
  ];

  for (const entry of candidates) {
    if (!entry.file || historico.usedPaths.has(entry.file) || historico.blockedPaths.has(entry.file)) {
      continue;
    }
    const abs = path.join(PUBLIC_DIR, entry.file.replace(/^\//, ''));
    if (!fs.existsSync(abs)) continue;
    const sha256 = sha256Buffer(fs.readFileSync(abs));
    if (historico.usedHashes.has(sha256)) continue;

    if (!dryRun) {
      registry.pool = registry.pool.filter((p) => p.file !== entry.file);
      registry.used.push({ ...entry, sha256, postSlug: slug });
      salvarRegistro(registry);
    }

    return {
      imagem: entry.file,
      imagemCredito: entry.credit || `Foto: ${entry.creator || 'Arquivo'} (${entry.license || 'CC0'})`,
      nivel: 'pool-curado'
    };
  }
  return null;
}

async function tentarPexels(queries, slug, registry, historico, dryRun) {
  const apiKey = process.env.PEXELS_API_KEY;
  if (!apiKey) return null;

  for (const query of queries) {
    try {
      const url = `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&orientation=landscape&per_page=30`;
      const res = await fetch(url, {
        headers: { Authorization: apiKey, 'User-Agent': USER_AGENT },
        signal: AbortSignal.timeout(15000)
      });
      if (!res.ok) continue;
      const data = await res.json();
      for (const photo of data.photos || []) {
        const sid = `pexels:${photo.id}`;
        if (historico.usedSourceIds.has(sid) || historico.usedUrls.has(photo.url)) continue;
        if (BLOCKED_PHOTO_RE.test(photo.alt || '')) continue;
        const downloadUrl = photo.src?.large2x || photo.src?.landscape || photo.src?.large;
        if (!downloadUrl) continue;

        const dl = await baixarEValidarJpeg(downloadUrl, historico);
        if (!dl) continue;

        const fileRel = `/images/blog/${slug}.jpg`;
        const credit = `Foto: ${photo.photographer || 'Pexels'} / Pexels`;
        if (!dryRun) {
          fs.mkdirSync(BLOG_IMAGES_DIR, { recursive: true });
          fs.writeFileSync(path.join(BLOG_IMAGES_DIR, `${slug}.jpg`), dl.buf);
          registry.used.push({
            file: fileRel,
            source: 'pexels',
            sourceId: String(photo.id),
            sourceUrl: photo.url,
            title: photo.alt || query,
            creator: photo.photographer || 'Pexels',
            license: 'Pexels',
            credit,
            sha256: dl.sha256,
            postSlug: slug
          });
          salvarRegistro(registry);
        }

        return { imagem: fileRel, imagemCredito: credit, nivel: 'pexels-api', sourceUrl: photo.url };
      }
    } catch {
      continue;
    }
  }
  return null;
}

async function buscarCandidatasOpenverse(query) {
  const url = `https://api.openverse.org/v1/images/?q=${encodeURIComponent(query)}&category=photograph&license_type=commercial&aspect_ratio=wide&source=stocksnap,wordpress,flickr&page_size=20`;
  const res = await fetch(url, {
    headers: { 'User-Agent': USER_AGENT },
    signal: AbortSignal.timeout(15000)
  });
  if (!res.ok) return [];
  const data = await res.json();
  return (data.results || [])
    .filter((item) => {
      if (!item.url) return false;
      const text = `${item.title || ''} ${item.creator || ''} ${(item.tags || []).map((t) => t.name).join(' ')}`;
      if (BLOCKED_PHOTO_RE.test(text)) return false;
      const w = Number(item.width || 0);
      const h = Number(item.height || 0);
      if (w < 800 || h < 450) return false;
      const ratio = w / h;
      return ratio >= 1.15 && ratio <= 2.3;
    })
    .map((item) => ({
      source: item.source,
      sourceId: String(item.id),
      sourceUrl: item.foreign_landing_url || item.url,
      downloadUrl: item.url,
      title: item.title || query,
      creator: stripHtml(item.creator || 'Fotógrafo independente'),
      license: (item.license || 'cc0').toUpperCase()
    }));
}

async function buscarCandidatasWikimedia(query) {
  const url = `https://commons.wikimedia.org/w/api.php?action=query&format=json&formatversion=2&generator=search&gsrnamespace=6&gsrlimit=15&gsrsearch=${encodeURIComponent(query + ' filetype:bitmap')}&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1280&iiextmetadatafilter=LicenseShortName|Artist|ImageDescription`;
  const res = await fetch(url, {
    headers: { 'User-Agent': USER_AGENT },
    signal: AbortSignal.timeout(15000)
  });
  if (!res.ok) return [];
  const data = await res.json();
  const out = [];
  for (const page of data.query?.pages || []) {
    const info = page.imageinfo?.[0];
    if (!info || info.mime !== 'image/jpeg') continue;
    const w = Number(info.width || 0);
    const h = Number(info.height || 0);
    if (w < 900 || h < 500) continue;
    const ratio = w / h;
    if (ratio < 1.15 || ratio > 2.3) continue;
    const lic = stripHtml(info.extmetadata?.LicenseShortName?.value || '');
    if (!/(CC0|CC BY|Public domain)/i.test(lic) || /NC|ND/i.test(lic)) continue;
    const title = (page.title || '').replace(/^File:/, '').replace(/\.[^.]+$/, '');
    const desc = stripHtml(info.extmetadata?.ImageDescription?.value || '');
    if (BLOCKED_PHOTO_RE.test(`${title} ${desc}`)) continue;
    out.push({
      source: 'wikimedia',
      sourceId: String(page.pageid || title),
      sourceUrl: info.descriptionurl || info.url,
      downloadUrl: info.thumburl || info.url,
      title,
      creator: stripHtml(info.extmetadata?.Artist?.value || 'Wikimedia Commons'),
      license: lic
    });
  }
  return out;
}

function formatarNomeFonte(source) {
  if (source === 'wikimedia') return 'Wikimedia Commons';
  if (source === 'stocksnap') return 'StockSnap';
  if (source === 'wordpress') return 'WordPress Photo Directory';
  if (source === 'flickr') return 'Flickr';
  return source;
}

async function tentarBancosAbertos(queries, slug, registry, historico, dryRun) {
  const buscas = [...queries, 'stationery shop notebooks', 'gift box ribbon paper'];
  for (const query of buscas) {
    let candidatas = [];
    try {
      const ov = await buscarCandidatasOpenverse(query);
      candidatas.push(...ov);
    } catch {
      // continua para Wikimedia
    }
    try {
      const wm = await buscarCandidatasWikimedia(query);
      candidatas.push(...wm);
    } catch {
      // ignora erro isolado de consulta
    }

    for (const cand of candidatas) {
      const sid = `${cand.source}:${cand.sourceId}`;
      if (historico.usedSourceIds.has(sid) || historico.usedUrls.has(cand.sourceUrl)) {
        continue;
      }
      try {
        const dl = await baixarEValidarJpeg(cand.downloadUrl, historico);
        if (!dl) continue;

        const fileRel = `/images/blog/${slug}.jpg`;
        const credit = `Foto: ${cand.creator} / ${formatarNomeFonte(cand.source)} (${cand.license})`;

        if (!dryRun) {
          fs.mkdirSync(BLOG_IMAGES_DIR, { recursive: true });
          fs.writeFileSync(path.join(BLOG_IMAGES_DIR, `${slug}.jpg`), dl.buf);
          registry.used.push({
            file: fileRel,
            source: cand.source,
            sourceId: cand.sourceId,
            sourceUrl: cand.sourceUrl,
            title: cand.title,
            creator: cand.creator,
            license: cand.license,
            credit,
            sha256: dl.sha256,
            postSlug: slug
          });
          salvarRegistro(registry);
        }

        return {
          imagem: fileRel,
          imagemCredito: credit,
          nivel: `api-aberta:${cand.source}`,
          sourceUrl: cand.sourceUrl
        };
      } catch {
        continue;
      }
    }
  }
  return null;
}

async function obterFotoRealUnica(tema, slug, { dryRun = false, forceOnline = false } = {}) {
  const registry = lerRegistro();
  const historico = carregarHistoricoImagens(registry);
  const queries = tema.buscaFoto && tema.buscaFoto.length > 0
    ? tema.buscaFoto
    : ['stationery store notebooks', 'gift box craft paper'];

  if (!forceOnline) {
    const doPool = tentarPoolCurado(tema, slug, registry, historico, dryRun);
    if (doPool) return doPool;
  }

  const doPexels = await tentarPexels(queries, slug, registry, historico, dryRun);
  if (doPexels) return doPexels;

  const doAberto = await tentarBancosAbertos(queries, slug, registry, historico, dryRun);
  if (doAberto) return doAberto;

  throw new Error(
    `Não foi possível encontrar uma fotografia real inédita para "${tema.titulo}". ` +
    'Publicação abortada para evitar fotos repetidas ou de IA.'
  );
}

function obterDataJapao() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Tokyo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(new Date());
}

function jaPublicadoHoje(dataHoje) {
  if (!fs.existsSync(BLOG_DIR)) return false;
  const files = fs.readdirSync(BLOG_DIR).filter((f) => f.endsWith('.md'));
  const dateRe = new RegExp(`^data:\\s*["']?${dataHoje}["']?\\s*$`, 'm');
  for (const file of files) {
    const content = fs.readFileSync(path.join(BLOG_DIR, file), 'utf8');
    if (dateRe.test(content)) return file;
  }
  return false;
}

function escolherTema(args, postsExistentes) {
  const temaArgIndex = args.indexOf('--tema');
  if (temaArgIndex !== -1 && args[temaArgIndex + 1]) {
    const tituloCustom = args[temaArgIndex + 1];
    return {
      titulo: tituloCustom,
      descricao: `Ideias delicadas e dicas especiais sobre ${tituloCustom.toLowerCase()} para quem mora no Japão, criadas com carinho pela Equipe Mania da Arte.`,
      categoria: 'dicas-de-decoracao',
      corFundoPastel: 'bg-[#F3E5E8]',
      tags: ['papelaria afetiva', 'japão', 'família', 'dicas criativas'],
      buscaFoto: ['Japanese stationery shop', 'stationery notebook desk'],
      secoes: [
        {
          subtitulo: 'O valor da personalização em cada detalhe',
          conteudo: 'Ter uma peça criada exclusivamente para você traz um sentimento único de aconchego e pertencimento, unindo a precisão japonesa ao carinho do artesanato brasileiro.'
        },
        {
          subtitulo: 'Como encomendar sob medida no Japão',
          conteudo: 'Você escolhe as cores, o tema e os nomes. Enviamos a prévia digital pelo WhatsApp e só iniciamos a produção artesanal após a sua total aprovação.'
        }
      ]
    };
  }

  const temasDisponiveis = bancoTemas.filter((t) => !postsExistentes.includes(slugify(t.titulo)));
  if (temasDisponiveis.length > 0) {
    return temasDisponiveis[0];
  }

  const dinamicosDisponiveis = fallbackTemasDinamicos.filter((t) => !postsExistentes.includes(slugify(t.titulo)));
  const baseDinamico = dinamicosDisponiveis.length > 0
    ? dinamicosDisponiveis[0]
    : {
        ...fallbackTemasDinamicos[postsExistentes.length % fallbackTemasDinamicos.length],
        titulo: `${fallbackTemasDinamicos[postsExistentes.length % fallbackTemasDinamicos.length].titulo} (${obterDataJapao().slice(0, 7)})`
      };

  return {
    ...baseDinamico,
    secoes: [
      {
        subtitulo: 'Detalhes feitos à mão que encantam',
        conteudo: 'Cada nova criação traz acabamentos exclusivos com papéis especiais de alta gramatura, foil metálico e recortes artesanais pensados para a rotina e celebrações da sua família no Japão.'
      },
      {
        subtitulo: 'Encomende com envio para todo o Japão',
        conteudo: 'Entre em contato conosco pelo WhatsApp e receba seu atendimento em português, com prévia digital para aprovação antes da produção artesanal.'
      }
    ]
  };
}

function gerarPost(temaEscolhido, slug, foto, isDraft = false, dryRun = false) {
  const dataHoje = obterDataJapao();

  if (!fs.existsSync(BLOG_DIR)) {
    fs.mkdirSync(BLOG_DIR, { recursive: true });
  }

  const arquivoPath = path.join(BLOG_DIR, `${slug}.md`);
  const creditoLinha = foto.imagemCredito
    ? `imagemCredito: "${foto.imagemCredito.replace(/"/g, '\\"')}"\n`
    : '';

  let markdown = `---
titulo: "${temaEscolhido.titulo}"
descricao: "${temaEscolhido.descricao}"
data: ${dataHoje}
categoria: "${temaEscolhido.categoria}"
imagem: "${foto.imagem}"
${creditoLinha}corFundoPastel: "${temaEscolhido.corFundoPastel}"
autor: "Equipe Mania da Arte"
tags: ${JSON.stringify(temaEscolhido.tags)}
destaque: false
draft: ${isDraft}
---

${temaEscolhido.descricao}

---

`;

  for (const secao of temaEscolhido.secoes) {
    markdown += `## ${secao.subtitulo}\n\n${secao.conteudo}\n\n`;
  }

  markdown += `---

## Vamos criar uma celebração linda juntos no Japão?

Se você sonha com uma festa cheia de amor, uma lembrancinha inesquecível ou quer presentear alguém especial aqui no Japão, a **Equipe Mania da Arte** está pronta para sonhar junto com você.

✨ **Vantagens para Membros do Clube:** 
Lembre-se de que os membros do nosso **Clube Mania da Arte** garantem **15% de desconto** imediato em todas as peças do catálogo por apenas **¥500/mês**, prioridade na confecção e ganham **1 Topo de Bolo de presente a cada 12 meses** de clube! *(Nome e idade, para bolo de até 20cm)*.

Fale conosco diretamente pelo WhatsApp no Japão: **[+81 70-2297-3498](https://wa.me/817022973498)** e receba a prévia digital da sua arte com todo o carinho.
`;

  markdown = validarTomDeVoz(markdown);

  if (!dryRun) {
    fs.writeFileSync(arquivoPath, markdown, 'utf-8');
    console.log(`\n🎉 [AGENTE DE CONTEÚDO]: Novo post criado com sucesso!`);
  } else {
    console.log(`\n🧪 [DRY-RUN]: Simulação concluída (nenhum arquivo foi alterado).`);
  }

  console.log(`📄 Arquivo: src/content/blog/${slug}.md`);
  console.log(`🏷️ Categoria: ${temaEscolhido.categoria}`);
  console.log(`🖼️ Foto real (${foto.nivel}): ${foto.imagem}`);
  if (foto.imagemCredito) console.log(`📸 ${foto.imagemCredito}`);
  if (foto.sourceUrl) console.log(`🌐 Origem: ${foto.sourceUrl}`);
  console.log(`🔒 Status: ${isDraft ? 'Rascunho (Draft)' : 'Publicado (Live)'}`);
  console.log(`🔗 URL: https://maniadaarte.digital/blog/${slug}`);

  return { slug, titulo: temaEscolhido.titulo };
}

async function main() {
  const args = process.argv.slice(2);
  const isAuto = args.includes('--auto');
  const isForce = args.includes('--force');
  const hasCustomTema = args.includes('--tema');
  const isDraft = args.includes('--draft');
  const isGit = args.includes('--git');
  const dryRun = args.includes('--dry-run');
  const forceOnline = args.includes('--online');

  const dataHojeJst = obterDataJapao();
  if (isAuto && !isForce && !hasCustomTema && !dryRun) {
    const postDeHoje = jaPublicadoHoje(dataHojeJst);
    if (postDeHoje) {
      console.log(`ℹ️ [AGENTE DE CONTEÚDO]: Já existe artigo publicado hoje (${dataHojeJst} JST): ${postDeHoje}. Pulando execução duplicada.`);
      return;
    }
  }

  const postsExistentes = fs.existsSync(BLOG_DIR)
    ? fs.readdirSync(BLOG_DIR).filter((f) => f.endsWith('.md')).map((f) => f.replace('.md', ''))
    : [];

  const temaEscolhido = escolherTema(args, postsExistentes);
  let slug = slugify(temaEscolhido.titulo);
  if (postsExistentes.includes(slug)) {
    slug = `${slug}-${Date.now().toString().slice(-4)}`;
  }

  const foto = await obterFotoRealUnica(temaEscolhido, slug, { dryRun, forceOnline });
  const resultado = gerarPost(temaEscolhido, slug, foto, isDraft, dryRun);

  if (isGit && !dryRun) {
    try {
      console.log('\n🚀 [AGENTE GIT]: Enviando post automaticamente para o GitHub e Vercel...');
      execSync('git add src/content/blog/ public/images/ scripts/image-registry.json', { stdio: 'inherit' });
      execSync(`git commit -m "feat(blog): novo artigo '${resultado.titulo}'"`, { stdio: 'inherit' });
      execSync('git push origin main', { stdio: 'inherit' });
      console.log('✅ Deploy disparado com sucesso na Vercel!');
    } catch (err) {
      console.error('⚠️ Aviso: Não foi possível executar o git push automático:', err.message);
    }
  }
}

main().catch((err) => {
  console.error(`\n❌ [ERRO NO AGENTE DE CONTEÚDO]: ${err.message}`);
  process.exit(1);
});
