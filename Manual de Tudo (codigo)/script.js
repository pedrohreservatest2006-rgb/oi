// script.js - Relógio e funcionalidades gerais

function updateClock() {
  const clockElement = document.getElementById("clock")
  if (clockElement) {
    const now = new Date()
    const hours = String(now.getHours()).padStart(2, "0")
    const minutes = String(now.getMinutes()).padStart(2, "0")
    const seconds = String(now.getSeconds()).padStart(2, "0")
    clockElement.textContent = `${hours}:${minutes}:${seconds}`
  }
}

// Atualiza o relógio a cada segundo
setInterval(updateClock, 1000)
updateClock()

// Carrega tópicos personalizados no menu principal
document.addEventListener("DOMContentLoaded", () => {
  const cardsContainer = document.getElementById("cardsContainer")

  if (cardsContainer) {
    try {
      const savedTopics = localStorage.getItem("customTopics")

      if (savedTopics) {
        const topics = JSON.parse(savedTopics)

        if (Array.isArray(topics)) {
          topics.forEach((topic, index) => {
            const card = document.createElement("div")
            card.className = "card"
            card.onclick = () => (window.location.href = `topico-custom.html?id=${index}`)

            card.innerHTML = `
              <div class="card-icon">${topic.icon || "💻"}</div>
              <h2>${topic.title}</h2>
              <p>${topic.description} →</p>
            `

            // Insere antes do card "Adicionar Tópico"
            const addCard = cardsContainer.querySelector(".card-add")
            if (addCard) {
              cardsContainer.insertBefore(card, addCard)
            } else {
              cardsContainer.appendChild(card)
            }
          })
        }
      }
    } catch (error) {
      console.error("Erro ao carregar tópicos personalizados:", error)
    }
  }
})
