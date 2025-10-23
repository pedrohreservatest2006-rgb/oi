// add-topic.js - Script para adicionar novos tópicos com análise automática de código

let addBlockCounter = 0

/**
 * Escapa caracteres HTML para prevenir XSS
 */
function escapeHtml(text) {
  const div = document.createElement("div")
  div.textContent = text || ""
  return div.innerHTML
}

/**
 * Gera explicação estruturada no formato do formatacao.html
 */
function generateStructuredExplanation(code, type) {
  if (!code || !type) return { sections: [], table: [], tips: [] }

  const lines = code.split("\n").filter((line) => line.trim())
  const sections = []
  const table = []
  const tips = []

  if (type === "html") {
    const hasDoctype = /<!doctype/i.test(code)
    const hasHead = /<head/i.test(code)
    const hasBody = /<body/i.test(code)
    const hasImages = /<img/i.test(code)
    const hasForms = /<form|<input|<button/i.test(code)
    const hasTitles = /<h[1-6]/i.test(code)
    const hasLinks = /<a\s+/i.test(code)
    const hasTables = /<table/i.test(code)

    if (hasDoctype || hasHead || hasBody) {
      sections.push({
        title: "Estrutura Básica do Documento",
        content:
          "Este código contém a estrutura fundamental de um documento HTML, incluindo a declaração DOCTYPE, elementos head e body.",
        code: code
          .split("\n")
          .filter((l) => /<!doctype|<html|<head|<body/i.test(l))
          .join("\n"),
      })
      table.push({ tag: "<!DOCTYPE html>", description: "Declaração do tipo de documento HTML5" })
      table.push({ tag: "<html>", description: "Elemento raiz que envolve todo o conteúdo" })
      table.push({ tag: "<head>", description: "Contém metadados, título e links" })
      table.push({ tag: "<body>", description: "Contém o conteúdo visível da página" })
      tips.push("Sempre declare o DOCTYPE no início do documento")
      tips.push("Use UTF-8 como charset para suportar acentuação")
    }

    if (hasImages) {
      sections.push({
        title: "Trabalhando com Imagens",
        content:
          "O código utiliza a tag <img> para inserir imagens. É fundamental usar os atributos src (caminho da imagem) e alt (texto alternativo para acessibilidade).",
        code: code
          .split("\n")
          .filter((l) => /<img/i.test(l))
          .join("\n"),
      })
      table.push({ tag: "<img>", description: "Insere uma imagem no documento" })
      table.push({ tag: "src", description: "Atributo que define o caminho da imagem" })
      table.push({ tag: "alt", description: "Texto alternativo para acessibilidade" })
      tips.push("Sempre adicione o atributo alt nas imagens")
      tips.push("Use formatos modernos como WebP para melhor performance")
    }

    if (hasForms) {
      sections.push({
        title: "Formulários e Entrada de Dados",
        content:
          "Formulários permitem que usuários enviem dados. Use <form> como container e <input>, <button> para campos de entrada.",
        code: code
          .split("\n")
          .filter((l) => /<form|<input|<button/i.test(l))
          .join("\n"),
      })
      table.push({ tag: "<form>", description: "Container para elementos de formulário" })
      table.push({ tag: "<input>", description: "Campo de entrada de dados" })
      table.push({ tag: "<button>", description: "Botão clicável" })
      tips.push("Use labels para melhorar acessibilidade dos formulários")
      tips.push("Valide dados tanto no cliente quanto no servidor")
    }

    if (hasTitles) {
      sections.push({
        title: "Hierarquia de Títulos",
        content:
          "Os títulos (H1 a H6) organizam o conteúdo hierarquicamente. H1 é o mais importante e deve ser único na página.",
        code: code
          .split("\n")
          .filter((l) => /<h[1-6]/i.test(l))
          .join("\n"),
      })
      table.push({ tag: "<h1>", description: "Título principal (mais importante)" })
      table.push({ tag: "<h2>", description: "Subtítulo de segundo nível" })
      table.push({ tag: "<h3> a <h6>", description: "Títulos de níveis inferiores" })
      tips.push("Use apenas um H1 por página")
      tips.push("Não pule níveis de hierarquia (ex: H1 → H3)")
    }

    if (hasLinks) {
      sections.push({
        title: "Links e Navegação",
        content:
          "A tag <a> cria links clicáveis. Use o atributo href para definir o destino e target para controlar como o link abre.",
        code: code
          .split("\n")
          .filter((l) => /<a\s+/i.test(l))
          .join("\n"),
      })
      table.push({ tag: "<a>", description: "Cria um link/âncora" })
      table.push({ tag: "href", description: "Define o destino do link" })
      table.push({ tag: "target", description: "Controla como o link abre (_blank, _self)" })
      tips.push("Use target='_blank' com rel='noopener noreferrer' para segurança")
    }

    if (hasTables) {
      sections.push({
        title: "Tabelas HTML",
        content:
          "Tabelas organizam dados em linhas e colunas. Use <table>, <tr> (linhas), <th> (cabeçalhos) e <td> (células).",
        code: code
          .split("\n")
          .filter((l) => /<table|<tr|<th|<td/i.test(l))
          .join("\n"),
      })
      table.push({ tag: "<table>", description: "Container da tabela" })
      table.push({ tag: "<tr>", description: "Linha da tabela" })
      table.push({ tag: "<th>", description: "Célula de cabeçalho" })
      table.push({ tag: "<td>", description: "Célula de dados" })
      tips.push("Use tabelas apenas para dados tabulares, não para layout")
    }
  } else if (type === "css") {
    const hasColors = /color:|background/i.test(code)
    const hasFonts = /font-/i.test(code)
    const hasLayout = /display:|flex|grid|position/i.test(code)
    const hasSpacing = /margin|padding/i.test(code)

    sections.push({
      title: "Estilização com CSS",
      content:
        "CSS (Cascading Style Sheets) controla a aparência visual dos elementos HTML. Use seletores para escolher elementos e propriedades para estilizá-los.",
      code: code,
    })

    if (hasColors) {
      table.push({ tag: "color", description: "Define a cor do texto" })
      table.push({ tag: "background", description: "Define cor ou imagem de fundo" })
      tips.push("Use variáveis CSS (--cor-principal) para manter consistência")
    }

    if (hasFonts) {
      table.push({ tag: "font-family", description: "Define a família de fontes" })
      table.push({ tag: "font-size", description: "Define o tamanho da fonte" })
      table.push({ tag: "font-weight", description: "Define o peso da fonte (negrito)" })
      tips.push("Use unidades relativas (rem, em) para melhor acessibilidade")
    }

    if (hasLayout) {
      table.push({ tag: "display", description: "Define o tipo de exibição do elemento" })
      table.push({ tag: "flexbox", description: "Sistema de layout flexível" })
      table.push({ tag: "grid", description: "Sistema de layout em grade" })
      tips.push("Flexbox é ideal para layouts unidimensionais")
      tips.push("Grid é ideal para layouts bidimensionais complexos")
    }

    if (hasSpacing) {
      table.push({ tag: "margin", description: "Espaçamento externo do elemento" })
      table.push({ tag: "padding", description: "Espaçamento interno do elemento" })
      tips.push("Use margin para espaçamento entre elementos")
      tips.push("Use padding para espaçamento interno")
    }
  } else if (type === "js") {
    const hasFunctions = /function\s+\w+|const\s+\w+\s*=\s*\(/.test(code)
    const hasVariables = /(const|let|var)\s+/.test(code)
    const hasDOM = /document\.|getElementById|querySelector/.test(code)
    const hasEvents = /addEventListener|onclick/.test(code)
    const hasLoops = /for\s*\(|while\s*\(|forEach/.test(code)
    const hasConditions = /if\s*\(|else|switch/.test(code)

    sections.push({
      title: "Programação com JavaScript",
      content:
        "JavaScript adiciona interatividade e comportamento dinâmico às páginas web. Permite manipular o DOM, responder a eventos e processar dados.",
      code: code,
    })

    if (hasFunctions) {
      table.push({ tag: "function", description: "Declara uma função reutilizável" })
      table.push({ tag: "arrow function", description: "Sintaxe moderna de função (=>)" })
      tips.push("Use funções para organizar e reutilizar código")
      tips.push("Arrow functions têm escopo léxico de 'this'")
    }

    if (hasVariables) {
      table.push({ tag: "const", description: "Declara constante (não pode ser reatribuída)" })
      table.push({ tag: "let", description: "Declara variável com escopo de bloco" })
      table.push({ tag: "var", description: "Declara variável (evite usar)" })
      tips.push("Prefira const sempre que possível")
      tips.push("Use let quando precisar reatribuir valores")
    }

    if (hasDOM) {
      table.push({ tag: "document", description: "Objeto que representa o documento HTML" })
      table.push({ tag: "getElementById", description: "Seleciona elemento por ID" })
      table.push({ tag: "querySelector", description: "Seleciona elemento por seletor CSS" })
      tips.push("querySelector é mais flexível que getElementById")
    }

    if (hasEvents) {
      table.push({ tag: "addEventListener", description: "Adiciona ouvinte de evento" })
      tips.push("Use addEventListener em vez de atributos onclick no HTML")
      tips.push("Remova event listeners quando não forem mais necessários")
    }

    if (hasLoops) {
      table.push({ tag: "for", description: "Loop tradicional com contador" })
      table.push({ tag: "forEach", description: "Itera sobre arrays" })
      tips.push("Use forEach para arrays, for...of para iteráveis")
    }

    if (hasConditions) {
      table.push({ tag: "if/else", description: "Estrutura condicional" })
      tips.push("Use operador ternário para condições simples")
    }
  }

  return { sections, table, tips }
}

/**
 * Adiciona um novo bloco de código ao formulário
 */
function addCodeBlock(type, code = "") {
  const container = document.getElementById("codeBlocksContainer")
  if (!container) return null

  const typeLabel = type === "html" ? "HTML" : type === "css" ? "CSS" : "JavaScript"
  const typeIcon = type === "html" ? "📄" : type === "css" ? "🎨" : "⚡"

  const blockDiv = document.createElement("div")
  blockDiv.className = "code-block"
  blockDiv.setAttribute("data-block-id", addBlockCounter)
  blockDiv.setAttribute("data-block-type", type)

  blockDiv.innerHTML = `
    <div class="code-block-header">
      <h3>${typeIcon} Bloco ${typeLabel}</h3>
      <button 
        type="button" 
        class="btn-remove-code-block" 
        onclick="removeCodeBlock(${addBlockCounter})"
        aria-label="Remover bloco ${typeLabel}"
      >
        Remover
      </button>
    </div>
    <div class="form-group">
      <label>Código ${typeLabel}:</label>
      <textarea 
        class="code-input ${type}-code" 
        rows="10"
        aria-label="Digite o código ${typeLabel}"
      >${escapeHtml(code)}</textarea>
      <small>O sistema analisará e explicará seu código automaticamente ao salvar</small>
    </div>
    <div class="explanation-box" style="display:none"></div>
    <div class="example-box" style="display:none; margin-top:8px"></div>
  `

  container.appendChild(blockDiv)
  addBlockCounter++

  return blockDiv
}

/**
 * Remove um bloco de código
 */
function removeCodeBlock(blockId) {
  const block = document.querySelector(`[data-block-id="${blockId}"]`)
  if (block) {
    if (confirm("Tem certeza que deseja remover este bloco de código?")) {
      block.remove()
    }
  }
}

/**
 * Gera exemplo executável para o bloco de código
 */
function generateExampleForBlock(block) {
  if (!block || !block.code) return ""

  if (block.type === "html") {
    return `<!DOCTYPE html>\n<html><head><meta charset="utf-8"><style>body{font-family:Arial,Helvetica,sans-serif;padding:20px}</style></head><body>\n${block.code}\n</body></html>`
  }
  if (block.type === "css") {
    return `<!DOCTYPE html>\n<html><head><meta charset="utf-8"><style>\n${block.code}\n.sample-box{padding:12px;border-radius:6px;border:1px solid #ccc;margin-top:10px}\n</style></head><body>\n<div class="sample-box">Exemplo de elemento estilizado</div>\n</body></html>`
  }
  if (block.type === "js") {
    return `<!DOCTYPE html>\n<html><head><meta charset="utf-8"><style>body{font-family:Arial;padding:20px}</style></head><body>\n<button id="btn">Clique</button>\n<pre id="out" style="margin-top:10px;background:#f4f4f4;padding:10px;border-radius:6px"></pre>\n<script>\n${block.code}\n<\/script>\n</body></html>`
  }
  return ""
}

/**
 * Tenta adivinhar metadados do bloco baseado no código
 */
function guessBlockMeta(code, type) {
  const lower = (code || "").toLowerCase()
  let title = type === "html" ? "HTML" : type === "css" ? "CSS" : "JavaScript"
  let icon = type === "html" ? "📄" : type === "css" ? "🎨" : "⚡"

  if (type === "html") {
    if (lower.includes("<img") || lower.includes(" src=")) {
      title = "Imagens"
      icon = "🖼️"
    } else if (lower.includes("<form") || lower.includes("<input")) {
      title = "Formulário"
      icon = "📝"
    } else if (lower.includes("<table")) {
      title = "Tabela"
      icon = "📊"
    } else if (lower.includes("<h1") || lower.includes("<h2")) {
      title = "Títulos"
      icon = "📑"
    } else if (lower.includes("<nav") || lower.includes("<a ")) {
      title = "Navegação"
      icon = "🔗"
    }
  } else if (type === "js") {
    if (lower.includes("fetch") || lower.includes("xmlhttprequest")) {
      title = "Requisições"
      icon = "🌐"
    }
  }

  return { title, icon }
}

/**
 * Salva tópico no localStorage
 */
function saveTopic(topic) {
  try {
    const saved = localStorage.getItem("customTopics")
    const arr = saved ? JSON.parse(saved) : []

    if (!Array.isArray(arr)) {
      throw new Error("Dados corrompidos no localStorage")
    }

    arr.push(topic)
    localStorage.setItem("customTopics", JSON.stringify(arr))
    return true
  } catch (error) {
    console.error("Erro ao salvar tópico:", error)
    return false
  }
}

/**
 * Formata explicação estruturada em HTML
 */
function formatStructuredExplanation(structured) {
  let html = ""

  structured.sections.forEach((section) => {
    html += `<div class="explanation-item">
      <strong>${escapeHtml(section.title)}</strong>
      <p>${escapeHtml(section.content)}</p>
    </div>`
  })

  return html
}

/**
 * Gera pré-visualização de todos os blocos
 */
function generatePreviewFromBlocks() {
  const blocks = document.querySelectorAll(".code-block")
  const previewContent = document.getElementById("previewContent")
  const previewArea = document.getElementById("previewArea")

  if (!previewContent || !previewArea) return

  let html = ""

  blocks.forEach((block, index) => {
    const type = block.getAttribute("data-block-type") || "html"
    const codeTextarea = block.querySelector(".code-input")
    const code = codeTextarea ? codeTextarea.value.trim() : ""

    if (!code) return

    const structured = generateStructuredExplanation(code, type)
    const meta = guessBlockMeta(code, type)

    html += `<div class="preview-block"><h4>${meta.icon} ${meta.title} (Bloco ${index + 1})</h4>`
    html += `<pre style="background:#f4f4f4;padding:10px;border-radius:6px">${escapeHtml(code)}</pre>`
    html += `<div class="explanation-text">${formatStructuredExplanation(structured)}</div>`

    const example = generateExampleForBlock({ type, code })
    if (example) {
      html += `<div style="margin-top:8px"><h5>Exemplo</h5><iframe srcdoc="${escapeHtml(example)}" class="code-preview-iframe" style="min-height:140px;width:100%"></iframe></div>`
    }

    html += `</div><hr style="margin:16px 0">`
  })

  previewContent.innerHTML = html || "<p>Nenhum bloco com código foi encontrado.</p>"
  previewArea.style.display = "block"
  previewArea.scrollIntoView({ behavior: "smooth" })
}

// Inicialização
document.addEventListener("DOMContentLoaded", () => {
  addCodeBlock("html")

  const btnGenerate = document.getElementById("btnGenerate")
  if (btnGenerate) {
    btnGenerate.addEventListener("click", generatePreviewFromBlocks)
  }

  const form = document.getElementById("addTopicForm")
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault()

      const btnSave = document.getElementById("btnSave")
      if (btnSave) btnSave.disabled = true

      try {
        const titleInput = (document.getElementById("topicTitle") || { value: "" }).value.trim()
        const descriptionInput = (document.getElementById("topicDescription") || { value: "" }).value.trim()
        const iconInput = (document.getElementById("topicIcon") || { value: "" }).value

        const blocks = document.querySelectorAll(".code-block")
        const codeBlocks = []

        blocks.forEach((block) => {
          const type = block.getAttribute("data-block-type") || "html"
          const codeTextarea = block.querySelector(".code-input")
          const code = codeTextarea ? codeTextarea.value.trim() : ""

          if (code) {
            const structured = generateStructuredExplanation(code, type)
            const meta = guessBlockMeta(code, type)
            const example = generateExampleForBlock({ type, code })

            codeBlocks.push({
              type,
              code,
              structured,
              title: meta.title,
              icon: meta.icon,
              example,
            })
          }
        })

        if (codeBlocks.length === 0) {
          alert("Por favor, adicione pelo menos um bloco de código antes de salvar!")
          if (btnSave) btnSave.disabled = false
          return
        }

        const firstHtml = codeBlocks.find((b) => b.type === "html")
        let autoTitle = "Tópico Personalizado"
        let autoDescription = "Exemplo de código adicionado ao manual"
        let autoIcon = "💻"
        const tags = []

        if (firstHtml) {
          const htmlLower = firstHtml.code.toLowerCase()
          if (htmlLower.includes("<img") || htmlLower.includes(" src=")) {
            autoTitle = "Trabalhando com Imagens"
            autoDescription = "Aprenda a adicionar e manipular imagens no HTML"
            autoIcon = "🖼️"
            tags.push("imagens")
          } else if (htmlLower.includes("<form") || htmlLower.includes("<input")) {
            autoTitle = "Formulários HTML"
            autoDescription = "Criação de formulários e campos de entrada"
            autoIcon = "📝"
            tags.push("formulários")
          } else if (htmlLower.includes("<table") || htmlLower.includes("<tr") || htmlLower.includes("<td")) {
            autoTitle = "Tabelas HTML"
            autoDescription = "Estruturação de dados em tabelas"
            autoIcon = "📊"
            tags.push("tabelas")
          } else if (htmlLower.includes("<!doctype") || htmlLower.includes("<html") || htmlLower.includes("<head")) {
            autoTitle = "Estrutura Básica HTML"
            autoDescription = "Elementos fundamentais de um documento HTML"
            autoIcon = "🏗️"
            tags.push("estrutura")
          }
        }

        if (codeBlocks.some((b) => b.type === "css")) tags.push("css")
        if (codeBlocks.some((b) => b.type === "js")) tags.push("javascript")

        const topic = {
          title: titleInput || autoTitle,
          description: descriptionInput || autoDescription,
          icon: iconInput || autoIcon,
          codeBlocks,
          tags,
          createdAt: new Date().toISOString(),
        }

        const saved = saveTopic(topic)

        if (saved) {
          alert(`✅ Tópico "${topic.title}" adicionado com sucesso!`)
          window.location.href = "index.html"
        } else {
          alert("❌ Erro ao salvar o tópico. Por favor, tente novamente.")
          if (btnSave) btnSave.disabled = false
        }
      } catch (error) {
        console.error("Erro ao processar formulário:", error)
        alert("❌ Erro ao processar o formulário. Por favor, tente novamente.")
        if (btnSave) btnSave.disabled = false
      }
    })
  }
})
