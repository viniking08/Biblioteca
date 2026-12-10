const API = "http://localhost:3033";

const usuario = JSON.parse(localStorage.getItem("usuario"));
const token = localStorage.getItem("token");

// aviso no canto da tela no lugar do alert
function mostrarAviso(texto, tipo) {
    const aviso = document.createElement("div");
    aviso.className = `aviso ${tipo}`;
    aviso.textContent = texto;
    document.body.appendChild(aviso);

    setTimeout(() => aviso.classList.add("mostrar"), 10); // espera um pouco pra animacao funcionar
    setTimeout(() => aviso.classList.remove("mostrar"), 3000);
    setTimeout(() => aviso.remove(), 3500);
}

// se nao tiver logado volta pro login
if (!token || !usuario) {
    window.location.href = "login.html";
}

// o link de admin so aparece pra admin
if (usuario && usuario.tipo === "admin") {
    document.getElementById("linkAdmin").style.display = "flex";
}

const livrosGrid = document.getElementById("livrosGrid");
const pesquisa = document.getElementById("pesquisa");
let todosLivros = [];
let livroSelecionado = null;

// pega a capa pelo isbn no open library
function capaLivro(isbn) {
    return `https://covers.openlibrary.org/b/isbn/${isbn.replaceAll("-", "")}-L.jpg?default=false`;
}

async function buscarLivros() {
    try {
        const response = await fetch(`${API}/livros`, {
            headers: { "Authorization": `Bearer ${token}` }
        });

        // token venceu ou é invalido
        if (response.status === 401) {
            sair();
            return;
        }

        if (!response.ok) {
            throw new Error("Erro ao buscar livros");
        }

        todosLivros = await response.json();
        renderizarLivros(todosLivros);
    } catch (error) {
        console.log(error);
        livrosGrid.innerHTML = `<p class="mensagemVazia">Não foi possível carregar os livros.</p>`;
    }
}

function renderizarLivros(livros) {
    livrosGrid.innerHTML = "";

    if (livros.length === 0) {
        livrosGrid.innerHTML = `<p class="mensagemVazia">Nenhum livro encontrado.</p>`;
        return;
    }

    livros.forEach(i => {
        livrosGrid.innerHTML += `
        <div class="cardLivro" data-bs-toggle="modal" data-bs-target="#modalLivro" data-livro="${i.id}">
            <img src="${capaLivro(i.isbn)}" alt="${i.titulo}" onerror="this.src='../img/sem-capa.png'">
            <h5>${i.titulo}</h5>
        </div>
        `
    })
}

// filtra pelo titulo enquanto digita
pesquisa.addEventListener("input", () => {
    const texto = pesquisa.value.toLowerCase();
    const filtrados = todosLivros.filter(i => i.titulo.toLowerCase().includes(texto));
    renderizarLivros(filtrados);
});

livrosGrid.addEventListener("click", (event) => { // closest pega o card mesmo clicando na imagem
    const card = event.target.closest(".cardLivro");

    if (card) {
        livroSelecionado = todosLivros.find(i => i.id == card.dataset.livro);

        document.querySelector("#tituloLivro").textContent = livroSelecionado.titulo;
        document.querySelector("#anoLivro").textContent = livroSelecionado.ano_publicacao;
        document.querySelector("#paginasLivro").textContent = livroSelecionado.numero_paginas;
        document.querySelector("#sinopseLivro").textContent = livroSelecionado.sinopse;

        const capa = document.querySelector("#capaLivro");
        capa.onerror = () => capa.src = "../img/sem-capa.png";
        capa.src = capaLivro(livroSelecionado.isbn);
    }
});

document.getElementById("btnEmprestar").addEventListener("click", async () => {
    const hoje = new Date();
    const devolucao = new Date();
    devolucao.setDate(hoje.getDate() + 14); // prazo de 2 semanas

    const novoEmprestimo = {
        data_emprestimos: hoje.toISOString().slice(0, 10),
        data_devolucao: devolucao.toISOString().slice(0, 10),
        livros_id: livroSelecionado.id
    };

    try {
        const response = await fetch(`${API}/emprestimos`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify(novoEmprestimo)
        });

        if (!response.ok) {
            const data = await response.json();
            mostrarAviso(data.erro || data.mensagem || "Erro ao pegar emprestado", "erro");
            return;
        }

        mostrarAviso(`"${livroSelecionado.titulo}" emprestado! Devolva até ${devolucao.toLocaleDateString("pt-BR")}.`, "sucesso");
    } catch (error) {
        console.log(error);
        mostrarAviso("Não foi possível conectar com a API", "erro");
    }
});

function sair() {
    localStorage.removeItem("usuario");
    localStorage.removeItem("token");
    window.location.href = "login.html";
}

document.getElementById("btnSair").addEventListener("click", sair);

buscarLivros();