/***************************************************************************************
 * Objetivo: Integração com API de Cachorro (Versão Clean & Pinterest)
 * Autor:    Jean Costa 
 **************************************************************************************/

'use strict'

// Cache global para evitar múltiplas requisições da lista de raças
let listaRacasCache = []

const getTodasAsRacas = async () => {
    if (listaRacasCache.length > 0) return listaRacasCache

    try {
        const response = await fetch('https://dog.ceo/api/breeds/list/all')
        const data = await response.json()
        const racasObj = data.message
        const lista = []

        for (const raca in racasObj) {
            if (racasObj[raca].length === 0) {
                lista.push(raca)
            } else {
                racasObj[raca].forEach(subRaca => lista.push(`${subRaca} ${raca}`))
            }
        }
        listaRacasCache = lista
        return lista
    } catch (error) {
        console.error("Erro ao carregar raças:", error)
        return []
    }
}

const configurarAutocomplete = async () => {
    const inputRaca = document.getElementById('raca')
    const dropdown = document.getElementById('sugestoes-custom')
    const racas = await getTodasAsRacas()

    const filtrarEShow = (valor) => {
        dropdown.innerHTML = ''
        const termo = valor.toLowerCase().trim()
        
        if (!termo) {
            dropdown.classList.add('hidden')
            return
        }

        const filtradas = racas.filter(r => r.includes(termo)).slice(0, 10)

        if (filtradas.length === 0) {
            dropdown.classList.add('hidden')
            return;
        }

        filtradas.forEach(raca => {
            const li = document.createElement('li')
            li.className = "px-6 py-3 cursor-pointer hover:bg-rose-50 transition-colors font-semibold border-b border-slate-50 last:border-0"
            li.textContent = raca
            li.onclick = () => {
                inputRaca.value = raca
                dropdown.classList.add('hidden')
                preencherGaleria(raca)
            }
            dropdown.appendChild(li)
        })
        dropdown.classList.remove('hidden')
    }

    inputRaca.addEventListener('input', (e) => filtrarEShow(e.target.value))
    

    document.addEventListener('click', (e) => {
        if (!e.target.closest('#raca')) dropdown.classList.add('hidden')
    })
}

const getFotos = async (raca) => {
    const racaUrl = raca.toLowerCase().split(' ').reverse().join('/')
    try {
        const res = await fetch(`https://dog.ceo/api/breed/${racaUrl}/images`)
        const data = await res.json()
        return data.status === 'success' ? data.message : false
    } catch (e) { return false }
}

const criarCard = (url) => {
    const div = document.createElement('div')
    div.className = "card-anim break-inside-avoid mb-6 bg-white rounded-3xl overflow-hidden shadow-lg border border-slate-100 transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl inline-block w-full"
    
    const img = document.createElement('img')
    img.src = url
    img.className = "w-full h-auto block opacity-0 transition-opacity duration-500"
    img.loading = "lazy"
    
    // Mostra a foto apenas quando carregar para evitar "flicker"
    img.onload = () => img.classList.remove('opacity-0')
    
    div.appendChild(img)
    return div
}

const preencherGaleria = async (racaInformada = null) => {
    const galeria = document.getElementById('container-galeria')
    const status = document.getElementById('mensagem-status')
    const input = document.getElementById('raca')
    
    const raca = racaInformada || input.value;
    if (!raca) {
        status.textContent = "Digite algo para buscar! 🐶";
        return;
    }

    status.textContent = "Buscando... ✨"
    const urls = await getFotos(raca)

    if (urls) {
        status.textContent = ""
        const cards = urls.slice(0, 24).map(criarCard)
        galeria.replaceChildren(...cards)
    } else {
        status.textContent = "Raça não encontrada. Tente outra! 🔎"
        galeria.replaceChildren()
    }
}

// Botão Aleatório
const buscarAleatorio = async () => {
    const racas = await getTodasAsRacas()
    const sorteada = racas[Math.floor(Math.random() * racas.length)]
    document.getElementById('raca').value = sorteada
    preencherGaleria(sorteada)
}


document.getElementById('btn-buscar').addEventListener('click', () => preencherGaleria())
document.getElementById('btn-random').addEventListener('click', buscarAleatorio)
document.getElementById('raca').addEventListener('keypress', (e) => e.key === 'Enter' && preencherGaleria())

configurarAutocomplete()