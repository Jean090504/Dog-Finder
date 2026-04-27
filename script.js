/***************************************************************************************
 * Objetivo: Integração com API de Cachorro
 * Autor:    Jean Costa 
 * Data:     27/04/2026
 **************************************************************************************/

'use strict'


const getTodasAsRacas = async () => {
    try {
        const url = 'https://dog.ceo/api/breeds/list/all'
        const response = await fetch(url)
        const data = await response.json()

        const racasObj = data.message
        const listaRacas = []

        // A API retorna um objeto onde a chave é a raça e o valor é um array de sub-raças.
        // ex: ['poodle', 'french bulldog'])

        for (const raca in racasObj) {
            const subRacas = racasObj[raca]

            if (subRacas.length == 0) {
                listaRacas.push(raca)
            } else {
                // Se tem sub-raça (ex: bulldog), junta o nome (ex: french bulldog)
                subRacas.forEach(subRaca => {
                    listaRacas.push(`${subRaca} ${raca}`)
                })
            }
        }
        return listaRacas
    } catch (error) {
        console.error("Erro ao buscar a lista de raças: ", error)
        return []
    }
}

const configurarAutocomplete = async () => {
    const inputRaca = document.getElementById('raca')
    const dropdown = document.getElementById('sugestoes-custom')
    
    // Busca as raças na API uma única vez
    const racasDisponiveis = await getTodasAsRacas()

    // Função que desenha a lista com base no que foi digitado
    const renderizarLista = (textoDigitado) => {
        // Limpa a lista atual
        dropdown.createElement = ''
        
        // Filtra as raças que contêm o texto digitado
        const racasFiltradas = racasDisponiveis.filter(raca => 
            raca.includes(textoDigitado.toLowerCase())
        )

        // Se não achar nada ou o input estiver vazio, esconde a lista
        if (racasFiltradas.length === 0 || textoDigitado.trim() === '') {
            dropdown.classList.add('hidden')
            return
        }

        racasFiltradas.forEach(raca => {
            const li = document.createElement('li')
            li.textContent = raca

            li.className = "px-6 py-3 cursor-pointer text-slate-700 transition-colors hover:bg-rose-50 font-semibold"
            
            //Sugestão
            li.addEventListener('click', () => {
                inputRaca.value = raca
                dropdown.classList.add('hidden') 
                preencherGaleria()
            })

            dropdown.appendChild(li)
        })

        dropdown.classList.remove('hidden')
    }

    inputRaca.addEventListener('input', (event) => {
        renderizarLista(event.target.value)
    })

    document.addEventListener('click', (event) => {
        if (!inputRaca.contains(event.target) && !dropdown.contains(event.target)) {
            dropdown.classList.add('hidden')
        }
    })
}

const getUrlFotos = async (raca) =>{
    try {
        const racaFormatada = raca.toLowerCase().split(' ').reverse().join('/')

        const url = `https://dog.ceo/api/breed/${racaFormatada}/images`

        const response = await fetch(url)
        const data = await response.json()

        if (data.status == 'error') {
            throw new Error('Raça não encontrada')
        }

        return data.message
    } catch (error) {
        console.error("Erro na busca: ", error)
        return false
    }
    
}

const criarFoto = (urlFoto) => {
    const card = document.createElement('div')
    card.className = "bg-white rounded-3xl overflow-hidden shadow-md transition-all duration-300 hover:-translate-y-2 hover:shadow-xl"
    
    const foto = document.createElement('img')
    foto.src = urlFoto
    foto.className = 'w-full h-[280px] object-cover block'

    card.appendChild(foto)
    
    return card 
}

const preencherGaleria = async () => {
    const galeria = document.getElementById('container-galeria')
    const raca = document.getElementById('raca').value

    const urlFotos = await getUrlFotos(raca)

    if (urlFotos) {
        const fotos = urlFotos.map(criarFoto)

        galeria.replaceChildren(...fotos)
    } else {
        galeria.replaceChildren()
        alert('Raça não encontrada! Digite o nome em inglês!')
    }
}

document.getElementById('btn-buscar').addEventListener('click', preencherGaleria)

configurarAutocomplete()