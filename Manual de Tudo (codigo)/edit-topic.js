let blockCounter = 0

const urlParams = new URLSearchParams(window.location.search)
const topicId = urlParams.get("id")

function analyzeCodeAutomatically(code, type) {
  const lines = code.split("\n")
  let explanation = ""

  if (type === "html") {
    lines.forEach((line, index) => {
      const trimmed = line.trim()
      if (!trimmed) return

      const lineNum = index + 1

      if (trimmed.includes("<!DOCTYPE")) {
        explanation += `Linha ${lineNum}: Declaração do tipo de documento HTML5\n`
      } else if (trimmed.includes("<html")) {
        explanation += `Linha ${lineNum}: Tag de abertura do documento HTML\n`
      } else if (trimmed.includes("</html>")) {
        explanation += `Linha ${lineNum}: Tag de fechamento do documento HTML\n`
      } else if (trimmed.includes("<head")) {
        explanation += `Linha ${lineNum}: Início da seção de cabeçalho (metadados)\n`
      } else if (trimmed.includes("</head>")) {
        explanation += `Linha ${lineNum}: Fim da seção de cabeçalho\n`
      } else if (trimmed.includes("<title>")) {
        const title = trimmed.match(/<title>(.*?)<\/title>/)
        explanation += `Linha ${lineNum}: Define o título da página: "${title ? title[1] : ""}"\n`
      } else if (trimmed.includes("<body")) {
        explanation += `Linha ${lineNum}: Início do corpo do documento (conteúdo visível)\n`
      } else if (trimmed.includes("</body>")) {
        explanation += `Linha ${lineNum}: Fim do corpo do documento\n`
      } else if (trimmed.match(/<h[1-6]/)) {
        const level = trimmed.match(/<h([1-6])/)[1]
        explanation += `Linha ${lineNum}: Título de nível ${level}\n`
      } else if (trimmed.includes("<p>") || trimmed.includes("<p ")) {
        explanation += `Linha ${lineNum}: Parágrafo de texto\n`
      } else if (trimmed.includes("<div")) {
        explanation += `Linha ${lineNum}: Container div para agrupar elementos\n`
      } else if (trimmed.includes("<button")) {
        explanation += `Linha ${lineNum}: Botão interativo\n`
      } else if (trimmed.includes("<input")) {
        explanation += `Linha ${lineNum}: Campo de entrada de dados\n`
      } else if (trimmed.includes("<form")) {
        explanation += `Linha ${lineNum}: Início de um formulário\n`
      } else if (trimmed.includes("<img")) {
        explanation += `Linha ${lineNum}: Imagem\n`
      } else if (trimmed.includes("<a ")) {
        explanation += `Linha ${lineNum}: Link/âncora\n`
      } else if (trimmed.includes("<ul") || trimmed.includes("<ol")) {
        explanation += `Linha ${lineNum}: Lista ${trimmed.includes("<ul") ? "não ordenada" : "ordenada"}\n`
      } else if (trimmed.includes("<li")) {
        explanation += `Linha ${lineNum}: Item de lista\n`
      } else if (trimmed.includes("<script")) {
        explanation += `Linha ${lineNum}: Início de código JavaScript\n`
      } else if (trimmed.includes("<style")) {
        explanation += `Linha ${lineNum}: Início de código CSS\n`
      } else if (trimmed.includes("class=")) {
        const className = trimmed.match(/class=["']([^"']+)["']/)
        explanation += `Linha ${lineNum}: Define classe CSS: "${className ? className[1] : ""}"\n`
      } else if (trimmed.includes("id=")) {
        const id = trimmed.match(/id=["']([^"']+)["']/)
        explanation += `Linha ${lineNum}: Define ID: "${id ? id[1] : ""}"\n`
      }
    })
  } else if (type === "css") {
    lines.forEach((line, index) => {
      const trimmed = line.trim()
      if (!trimmed) return

      const lineNum = index + 1

      if (trimmed.match(/^[.#\w\s,>+~[\]]+\s*{/)) {
        const selector = trimmed.replace("{", "").trim()
        explanation += `Linha ${lineNum}: Seletor CSS "${selector}" - define estilos para este elemento\n`
      } else if (trimmed.includes("background")) {
        explanation += `Linha ${lineNum}: Define cor ou imagem de fundo\n`
      } else if (trimmed.includes("color:")) {
        explanation += `Linha ${lineNum}: Define cor do texto\n`
      } else if (trimmed.includes("font-")) {
        explanation += `Linha ${lineNum}: Define propriedade de fonte\n`
      } else if (trimmed.includes("margin")) {
        explanation += `Linha ${lineNum}: Define margem externa\n`
      } else if (trimmed.includes("padding")) {
        explanation += `Linha ${lineNum}: Define espaçamento interno\n`
      } else if (trimmed.includes("width") || trimmed.includes("height")) {
        explanation += `Linha ${lineNum}: Define dimensões do elemento\n`
      } else if (trimmed.includes("display")) {
        explanation += `Linha ${lineNum}: Define tipo de exibição do elemento\n`
      } else if (trimmed.includes("border")) {
        explanation += `Linha ${lineNum}: Define borda do elemento\n`
      }
    })
  } else if (type === "js") {
    lines.forEach((line, index) => {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith("//")) return

      const lineNum = index + 1

      if (trimmed.includes("function ")) {
        const funcName = trimmed.match(/function\s+(\w+)/)
        explanation += `Linha ${lineNum}: Declara função "${funcName ? funcName[1] : ""}"\n`
      } else if (trimmed.includes("const ") || trimmed.includes("let ") || trimmed.includes("var ")) {
        explanation += `Linha ${lineNum}: Declara variável\n`
      } else if (trimmed.includes("console.log")) {
        explanation += `Linha ${lineNum}: Exibe mensagem no console\n`
      } else if (trimmed.includes("alert(")) {
        explanation += `Linha ${lineNum}: Exibe alerta na tela\n`
      } else if (trimmed.includes("document.getElementById")) {
        explanation += `Linha ${lineNum}: Seleciona elemento HTML por ID\n`
      } else if (trimmed.includes("addEventListener")) {
        explanation += `Linha ${lineNum}: Adiciona evento a um elemento\n`
      } else if (trimmed.includes("if ") || trimmed.includes("if(")) {
        explanation += `Linha ${lineNum}: Condição if (se)\n`
      } else if (trimmed.includes("else")) {
        explanation += `Linha ${lineNum}: Condição else (senão)\n`
      } else if (trimmed.includes("for ") || trimmed.includes("for(")) {
        explanation += `Linha ${lineNum}: Loop for (repetição)\n`
      } else if (trimmed.includes("return ")) {
        explanation += `Linha ${lineNum}: Retorna valor da função\n`
      }
    })
  }

  return explanation || "Código personalizado - analise cada linha para entender sua função"
}

if (topicId === null) {
  alert("Tópico não encontrado!")
  window.location.href = "index.html"
} else {
  const savedTopics = localStorage.getItem("customTopics")
  if (!savedTopics) {
    alert("Nenhum tópico encontrado!")
    window.location.href = "index.html"
  } else {
    const topics = JSON.parse(savedTopics)
    const topic = topics[topicId]

    if (!topic) {
      alert("Tópico não encontrado!")
      window.location.href = "index.html"
    } else {
      document.getElementById("topicTitle").value = topic.title
      document.getElementById("topicDescription").value = topic.description || ""
      document.getElementById("topicIcon").value = topic.icon

      const container = document.getElementById("codeBlocksContainer")
      topic.codeBlocks.forEach((block, index) => {
        const typeLabel = block.type === "html" ? "HTML" : block.type === "css" ? "CSS" : "JavaScript"
        const typeIcon = block.type === "html" ? "📄" : block.type === "css" ? "🎨" : "⚡"

        const blockDiv = document.createElement("div")
        blockDiv.className = "code-block"
        blockDiv.setAttribute("data-block-id", blockCounter)
        blockDiv.setAttribute("data-block-type", block.type)

        const bTitle = block.title || block.type.toUpperCase()
        const bIcon = block.icon || typeIcon

        blockDiv.innerHTML = `
          <div class="code-block-header">
            <h3>${bIcon} Bloco ${typeLabel} #${index + 1} - ${bTitle}</h3>
            <button type="button" class="btn-remove-code-block" onclick="removeCodeBlock(${blockCounter})">Remover</button>
          </div>
          <div class="form-group">
            <label>Código ${typeLabel}:</label>
            <textarea class="code-input ${block.type}-code" rows="10">${block.code}</textarea>
            <small>O sistema analisará e explicará seu código automaticamente ao salvar</small>
          </div>
          ${block.explanation ? `\n          <div class="explanation-box">\n            <h3>📖 Explicação Existente:</h3>\n            <pre class="explanation-text">${block.explanation}</pre>\n          </div>` : ''}
          ${block.example ? `\n          <div class="example-block">\n            <h3>🔎 Exemplo:</h3>\n            <iframe srcdoc="${block.example}" class="code-preview-iframe" style="min-height:180px"></iframe>\n          </div>` : ''}
        `

        container.appendChild(blockDiv)
        blockCounter++
      })
    }
  }
}

function addCodeBlock(type) {
  const container = document.getElementById("codeBlocksContainer")
  const typeLabel = type === "html" ? "HTML" : type === "css" ? "CSS" : "JavaScript"
  const typeIcon = type === "html" ? "📄" : type === "css" ? "🎨" : "⚡"

  const blockDiv = document.createElement("div")
  blockDiv.className = "code-block"
  blockDiv.setAttribute("data-block-id", blockCounter)
  blockDiv.setAttribute("data-block-type", type)

  blockDiv.innerHTML = `
    <div class="code-block-header">
      <h3>${typeIcon} Bloco ${typeLabel}</h3>
      <button type="button" class="btn-remove-code-block" onclick="removeCodeBlock(${blockCounter})">Remover</button>
    </div>
    <div class="form-group">
      <label>Código ${typeLabel}:</label>
      <textarea class="code-input ${type}-code" rows="10" placeholder="Digite seu código ${typeLabel} aqui..."></textarea>
      <small>O sistema analisará e explicará seu código automaticamente ao salvar</small>
    </div>
  `

  container.appendChild(blockDiv)
  blockCounter++
}

function removeCodeBlock(blockId) {
  const block = document.querySelector(`[data-block-id="${blockId}"]`)
  if (block) {
    block.remove()
  }
}

document.getElementById("editTopicForm").addEventListener("submit", (e) => {
  e.preventDefault()

  const title = document.getElementById("topicTitle").value.trim()
  const description = document.getElementById("topicDescription").value.trim()
  const icon = document.getElementById("topicIcon").value

  const codeBlocks = []
  const blocks = document.querySelectorAll(".code-block")

  blocks.forEach((block) => {
    const type = block.getAttribute("data-block-type") || "html"
    const codeTextarea = block.querySelector(".code-input")

    const code = codeTextarea ? codeTextarea.value.trim() : ""

    if (code) {
      const explanation = analyzeCodeAutomatically(code, type)
      codeBlocks.push({
        type: type,
        code: code,
        explanation: explanation,
      })
    }
  })

  if (codeBlocks.length === 0) {
    alert("Por favor, mantenha pelo menos um bloco de código!")
    return
  }

  const savedTopics = localStorage.getItem("customTopics")
  const topics = JSON.parse(savedTopics)

  topics[topicId] = {
    title: title,
    description: description,
    icon: icon,
    codeBlocks: codeBlocks,
    createdAt: topics[topicId].createdAt,
    updatedAt: new Date().toISOString(),
  }

  localStorage.setItem("customTopics", JSON.stringify(topics))

  alert("Tópico atualizado com sucesso!")
  window.location.href = `topico-custom.html?id=${topicId}`
})
