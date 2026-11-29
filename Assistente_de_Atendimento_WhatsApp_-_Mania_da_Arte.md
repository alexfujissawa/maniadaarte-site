# Assistente de Atendimento & Qualificação — Mania da Arte (`maniadaarte.digital`)

Documento de configuração do fluxo de atendimento consultivo para o site **Mania da Arte** (Japão), com qualificação inteligente e transbordo com resumo formatado para o WhatsApp **`+81 70-8415-0288`** (`817084150288`).

---

## 1. Identidade Visual & Tom de Voz (Estilo *Papier*)

* **Persona:** Consultora criativa de ateliê — acolhedora, organizada, objetiva e atenta aos detalhes artesanais.
* **Localização & Logística:** Japão (código postal no formato `〒 000-0000` + província/cidade).
* **Paleta Oficial do Widget / Typebot:**
  * **Fundo principal (Papel):** `#FDFBF7`
  * **Cor primária (Cabeçalho, balão flutuante e mensagens do cliente):** `#4A3E40`
  * **Balões do assistente (Pastel suave):** `#F4ECE6` (borda `#E6DAD1`)
  * **Texto principal:** `#4A3E40`
  * **Botão de ação WhatsApp:** `#2E7D5B`
  * **Tipografia:** `Playfair Display` (títulos) e `DM Sans` (mensagens e botões)

---

## 2. Variáveis de Coleta

| Variável | Descrição | Exemplo de Valor |
| :--- | :--- | :--- |
| `{{nome}}` | Nome do cliente | `Mariana` |
| `{{categoria}}` | Tipo de projeto escolhido | `Papelaria para Festas` |
| `{{escopo}}` | Itens, tamanhos, miolo ou quantidade | `1 topo de bolo + 25 caixinhas` |
| `{{detalhes}}` | Tema, paleta de cores, nome ou frase | `Jardim encantado, tons pastel, Clara 1 ano` |
| `{{prazo}}` | Data limite para estar com o pedido em mãos | `15/12` |
| `{{cep_japao}}` | Código postal (`〒`) e cidade/província no Japão | `〒 431-0431 - Kosai-shi, Shizuoka` |

---

## 3. Roteiro do Fluxo de Qualificação

### Etapa 1 — Saudação e Conexão Inicial
* **Mensagem 1:**
  > Olá! Bem-vindo(a) à **Mania da Arte** ✨
* **Mensagem 2:**
  > Para prepararmos um orçamento sob medida para você, qual é o seu **nome**?
* **Entrada:** Texto livre → salva em `{{nome}}`.

---

### Etapa 2 — Triagem de Categoria
* **Mensagem:**
  > Prazer, **{{nome}}**! Qual projeto você gostaria de personalizar com a gente hoje?
* **Opções (Botões) → salva em `{{categoria}}`:**
  1. `📓 Encadernação & Presentes (cadernos, agendas, kits)`
  2. `🎉 Papelaria para Festas (topos, lembrancinhas, kits)`
  3. `💼 Papelaria Corporativa (cartões, tags, adesivos)`
  4. `✨ Vi um modelo pronto no site ou Instagram`

---

### Etapa 3 — Escopo e Quantidade (Pergunta Condicional)
*Disparada conforme a escolha da Etapa 2 → salva em `{{escopo}}`:*

* **Se `Encadernação & Presentes`:**
  > Ótima escolha! Você já tem preferência de **tamanho** (ex.: A5, A6 ou colegial) e **tipo de miolo** (pautado, pontilhado, planner ou agenda)? Se for para presente, me conta também!
* **Se `Papelaria para Festas`:**
  > Que legal! Quais itens você pretende incluir (ex.: topo de bolo, caixinhas, tags) e qual a **quantidade aproximada** de peças ou convidados?
* **Se `Papelaria Corporativa`:**
  > Excelente! Quais materiais a sua marca precisa agora e qual a **quantidade estimada** por item (ex.: 50, 100, 300 unidades)? Você já possui o logotipo em alta resolução?
* **Se `Modelo do Site / Instagram`:**
  > Maravilha! Pode me enviar o **nome do produto** ou link do modelo que chamou sua atenção — e me dizer se gostaria de alguma adaptação?

---

### Etapa 4 — Direção Criativa e Referências
* **Mensagem:**
  > Como você imagina o visual desse projeto? Pode me contar o **tema, paleta de cores, nome ou frase** que deseja incluir. *(Fotos de referência ou logotipo você poderá enviar direto no WhatsApp logo em seguida!)*
* **Entrada:** Texto livre → salva em `{{detalhes}}`.

---

### Etapa 5 — Data-Limite (Agenda de Produção)
* **Mensagem:**
  > Para qual **data** você precisa estar com o pedido em mãos? Assim já verificamos a disponibilidade na nossa agenda de produção.
* **Entrada:** Texto livre → salva em `{{prazo}}`.

---

### Etapa 6 — Logística e Envio no Japão
* **Mensagem:**
  > Para já incluirmos o valor e o prazo de envio no Japão, qual o seu **código postal (〒) e província/cidade**? Caso prefira retirada local, é só avisar.
* **Entrada:** Texto livre → salva em `{{cep_japao}}`.

---

### Etapa 7 — Fechamento e Transbordo para o WhatsApp
* **Mensagem:**
  > Tudo anotado, **{{nome}}**! ✨ Clique abaixo para enviar o resumo do seu projeto direto no nosso WhatsApp e receber sua proposta personalizada.

* **Link de Redirecionamento (`wa.me`):**
  ```text
  https://wa.me/817084150288?text=Ol%C3%A1%2C%20Mania%20da%20Arte!%20%E2%9C%A8%20Fiz%20a%20solicita%C3%A7%C3%A3o%20pelo%20site%3A%0A%0A*Nome%3A*%20{{nome}}%0A*Categoria%3A*%20{{categoria}}%0A*Escopo%3A*%20{{escopo}}%0A*Detalhes%3A*%20{{detalhes}}%0A*Prazo%20desejado%3A*%20{{prazo}}%0A*C%C3%B3digo%20Postal%3A*%20{{cep_japao}}
  ```

---

## 4. Modelo da Mensagem Recebida no WhatsApp

Quando o cliente clicar em enviar, você receberá no número **`070-8415-0288`** a mensagem estruturada neste padrão:

```text
Olá, Mania da Arte! ✨ Fiz a solicitação pelo site:

*Nome:* {{nome}}
*Categoria:* {{categoria}}
*Escopo:* {{escopo}}
*Detalhes:* {{detalhes}}
*Prazo desejado:* {{prazo}}
*Código Postal:* {{cep_japao}}
```

---

## 5. Respostas Rápidas Complementares (Atendimento Humano)

* **Confirmação de recebimento no WhatsApp:**
  > Olá, {{nome}}! Recebi o resumo do seu pedido pelo site ✨ Vou analisar os detalhes e a disponibilidade na nossa agenda para preparar o seu orçamento. Se tiver alguma foto de referência ou logotipo, pode me mandar por aqui!

* **Dúvida sobre Frete no Japão:**
  > Enviamos para todo o Japão via Japan Post (Yu-Pack / Click Post / Letter Pack) ou Yamato Transport (Kuroneko), calculado conforme o tamanho da caixa e o seu código postal (`〒`).