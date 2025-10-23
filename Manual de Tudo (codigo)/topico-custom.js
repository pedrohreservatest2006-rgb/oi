// topico-custom.js - Exibe tópicos personalizados com análise de código

const urlParams = new URLSearchParams(window.location.search)
const topicId = urlParams.get("id")

/**
 * Escapa caracteres HTML para prevenir XSS
 */
function escapeHtml(text) {
  const div = document.createElement("div")
  div.textContent = text || ""
  return div.innerHTML
}

/**
 * Gera preview completo combinando HTML, CSS e JS
 */
function generateFullPreview(topic) {
  let htmlContent = ""
  let cssContent = ""
  let jsContent = ""

  topic.codeBlocks.forEach((block) => {
    if (block.type === "html") {
      htmlContent += block.code + "\n"
    } else if (block.type === "css") {
      cssContent += block.code + "\n"
    } else if (block.type === "js") {
      jsContent += block.code + "\n"
    }
  })

  return `<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <style>${cssContent}</style>
</head>
<body>
    ${htmlContent}
    <script>${jsContent}<\/script>
</body>
</html>`
}

/**
 * Formata explicação estruturada no estilo do formatacao.html
 */
function formatStructuredExplanation(structured) {
  if (!structured) return ""

  let html = ""

  if (structured.sections && structured.sections.length > 0) {
    structured.sections.forEach((section) => {
      html += `
        <div class="code-section">
          <h2>${escapeHtml(section.title)}</h2>
          <p>${escapeHtml(section.content)}</p>
          ${section.code ? `<pre><code>${escapeHtml(section.code)}</code></pre>` : ""}
        </div>
      `
    })
  }

  if (structured.table && structured.table.length > 0) {
    html += `
      <div class="code-section">
        <h2>📋 Tabela Resumo</h2>
        <table>
          <thead>
            <tr>
              <th>Tag/Propriedade</th>
              <th>Descrição</th>
            </tr>
          </thead>
          <tbody>
            ${structured.table
              .map(
                (row) => `
              <tr>
                <td><code>${escapeHtml(row.tag)}</code></td>
                <td>${escapeHtml(row.description)}</td>
              </tr>
            `,
              )
              .join("")}
          </tbody>
        </table>
      </div>
    `
  }

  if (structured.tips && structured.tips.length > 0) {
    html += `
      <div class="tips">
        <h2>💡 Boas Práticas</h2>
        <ul>
          ${structured.tips.map((tip) => `<li>${escapeHtml(tip)}</li>`).join("")}
        </ul>
      </div>
    `
  }

  return html
}

/**
 * Edita um tópico
 */
function editTopic(topicId) {
  alert("Funcionalidade de edição em desenvolvimento!")
}

/**
 * Exclui um tópico
 */
function deleteTopic(topicId) {
  if (!confirm("Tem certeza que deseja excluir este tópico? Esta ação não pode ser desfeita.")) {
    return
  }

  try {
    const savedTopics = localStorage.getItem("customTopics")
    if (!savedTopics) return

    const topics = JSON.parse(savedTopics)

    if (!Array.isArray(topics) || topicId < 0 || topicId >= topics.length) {
      alert("Erro: Tópico não encontrado.")
      return
    }

    topics.splice(topicId, 1)
    localStorage.setItem("customTopics", JSON.stringify(topics))

    alert("Tópico excluído com sucesso!")
    window.location.href = "index.html"
  } catch (error) {
    console.error("Erro ao excluir tópico:", error)
    alert("Erro ao excluir o tópico. Por favor, tente novamente.")
  }
}

// Carrega e exibe o tópico
try {
  if (topicId === null) {
    document.getElementById("topicContent").innerHTML = `
      <div class="content-page">
        <h1>Erro</h1>
        <p>Tópico não encontrado. <a href="index.html">Voltar ao menu</a></p>
      </div>
    `
  } else {
    const savedTopics = localStorage.getItem("customTopics")

    if (!savedTopics) {
      document.getElementById("topicContent").innerHTML = `
        <div class="content-page">
          <h1>Erro</h1>
          <p>Nenhum tópico personalizado encontrado. <a href="index.html">Voltar ao menu</a></p>
        </div>
      `
    } else {
      const topics = JSON.parse(savedTopics)
      const topic = topics[topicId]

      if (!topic) {
        document.getElementById("topicContent").innerHTML = `
          <div class="content-page">
            <h1>Erro</h1>
            <p>Tópico não encontrado. <a href="index.html">Voltar ao menu</a></p>
          </div>
        `
      } else {
        document.title = topic.title

        let codeBlocksHtml = ""
        topic.codeBlocks.forEach((block, index) => {
          const typeLabel = block.type === "html" ? "HTML" : block.type === "css" ? "CSS" : "JavaScript"
          const typeIcon = block.icon || (block.type === "html" ? "📄" : block.type === "css" ? "🎨" : "⚡")
          const blockTitle = block.title
            ? `${block.icon || ""} ${block.title}`
            : `${typeIcon} Código ${typeLabel} #${index + 1}`

          codeBlocksHtml += `
            <div class="code-section">
              <h2>${escapeHtml(blockTitle)}</h2>
              <pre><code>${escapeHtml(block.code)}</code></pre>

              ${block.structured ? formatStructuredExplanation(block.structured) : ""}

              ${
                block.example
                  ? `
              <div class="example-section" style="margin-top:20px;">
                <h2>🔎 Exemplo Visual</h2>
                <p class="preview-description">Veja como o código funciona na prática:</p>
                <iframe srcdoc="${escapeHtml(block.example)}" class="code-preview-iframe" style="min-height:200px"></iframe>
              </div>
              `
                  : ""
              }
            </div>
          `
        })

        document.getElementById("topicContent").innerHTML = `
          <div class="content-page">
            <a href="index.html" class="back-link">← Voltar ao menu</a>
            
            <div class="topic-header">
              <h1>${topic.icon} ${escapeHtml(topic.title)}</h1>
              <div class="topic-actions">
                <button class="btn-edit" onclick="editTopic(${topicId})">✏️ Editar</button>
                <button class="btn-delete" onclick="deleteTopic(${topicId})">🗑️ Excluir</button>
              </div>
            </div>
            <p class="topic-description" style="color:#666;margin-bottom:30px;font-size:1.1rem">${escapeHtml(topic.description)}</p>

            ${codeBlocksHtml}

            <div class="example-section">
              <h2>👁️ Visualização Completa</h2>
              <p class="preview-description">Veja abaixo como todo o código aparece quando executado no navegador:</p>
              <iframe 
                srcdoc="${escapeHtml(generateFullPreview(topic))}" 
                class="code-preview-iframe"
                style="min-height:400px"
              ></iframe>
            </div>
          </div>
        `
      }
    }
  }
} catch (error) {
  console.error("Erro ao carregar tópico:", error)
  document.getElementById("topicContent").innerHTML = `
    <div class="content-page">
      <h1>Erro</h1>
      <p>Ocorreu um erro ao carregar o tópico. <a href="index.html">Voltar ao menu</a></p>
    </div>
  `
}
