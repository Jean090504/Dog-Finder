/***************************************************************************************
 * Objetivo: Integração com API de Cachorro
 * Autor:    Jean Costa 
 * Data:     27/04/2026
 **************************************************************************************/

'use strict'

const getUrlFotos = async (raca) =>{
    try {
        const url = `https://dog.ceo/api/breed/${raca.toLowerCase()}/images`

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
    foto.className = 'foto'

    card.appendChild(foto)
    return foto
}

const preencherGaleria = async () => {
    const galeria = document.getElementById('container-galeria')
    const raca = document.getElementById('raca').value

    const urlFotos = await getUrlFotos(raca)

    const fotos = urlFotos.map(criarFoto)

    galeria.replaceChildren(...fotos)
}

document.getElementById('btn-buscar')
        .addEventListener('click', preencherGaleria)
