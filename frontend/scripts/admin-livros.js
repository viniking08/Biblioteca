const API = "http://localhost:3033";

const usuario = JSON.parse(localStorage.getItem("usuario"));
const token = localStorage.getItem("token");

// se nao tiver logado volta pro login
if (!token || !usuario) {
    window.location.href = "login.html";
}

// pagina so de admin
if (usuario && usuario.tipo !== "admin") {
    window.location.href = "inicio.html";
}

const tabelaLivros = document.getElementById("tabelaLivros");
const formLivro = document.getElementById("formLivro");
let todosLivros = [];
let idEditando = null; // null = criando, numero = editando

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
        renderizarLivros();
    } catch (error) {
        console.log(error);
        tabelaLivros.innerHTML = `<tr><td colspan="2" class="mensagemVazia">Não foi possível carregar os livros.</td></tr>`;
    }
}

function renderizarLivros() {
    tabelaLivros.innerHTML = "";

    todosLivros.forEach(i => {
        tabelaLivros.innerHTML += `
        <tr>
            <td>${i.titulo}</td>
            <td class="colunaAcoes">
                <i class="bi bi-pencil"></i><button class="btnAcao" data-editar="${i.id}">Editar</button>
                <i class="bi bi-trash"></i><button class="btnAcao" data-excluir="${i.id}">Excluir</button>
            </td>
        </tr>
        `
    })
}

document.getElementById("btnNovo").addEventListener("click", () => {
    idEditando = null;
    formLivro.reset();
    document.querySelector("#tituloModal").textContent = "Novo Livro";
});

tabelaLivros.addEventListener("click", async (event) => {

    if (event.target.dataset.editar) {
        const livro = todosLivros.find(i => i.id == event.target.dataset.editar);
        idEditando = livro.id;

        document.querySelector("#tituloModal").textContent = "Editar Livro";
        document.querySelector("#titulo").value = livro.titulo;
        document.querySelector("#isbn").value = livro.isbn;
        document.querySelector("#anoPublicacao").value = livro.ano_publicacao;
        document.querySelector("#numeroPaginas").value = livro.numero_paginas;
        document.querySelector("#sinopse").value = livro.sinopse;

        bootstrap.Modal.getOrCreateInstance("#modalForm").show();
    }

    if (event.target.dataset.excluir) {
        if (!confirm("Tem certeza que quer excluir esse livro?")) return;

        try {
            const response = await fetch(`${API}/livros/${event.target.dataset.excluir}`, {
                method: "DELETE",
                headers: { "Authorization": `Bearer ${token}` }
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.erro || data.mensagem || "Erro ao excluir livro");
                return;
            }

            buscarLivros();
        } catch (error) {
            console.log(error);
            alert("Não foi possível conectar com a API");
        }
    }
});

formLivro.addEventListener("submit", async (event) => {
    event.preventDefault();

    const livro = {
        titulo: document.querySelector("#titulo").value,
        isbn: document.querySelector("#isbn").value,
        ano_publicacao: document.querySelector("#anoPublicacao").value || null,
        numero_paginas: document.querySelector("#numeroPaginas").value || null,
        sinopse: document.querySelector("#sinopse").value
    };

    const url = idEditando ? `${API}/livros/${idEditando}` : `${API}/livros`;
    const metodo = idEditando ? "PUT" : "POST";

    try {
        const response = await fetch(url, {
            method: metodo,
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify(livro)
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.erro || data.mensagem || "Erro ao salvar livro");
            return;
        }

        bootstrap.Modal.getOrCreateInstance("#modalForm").hide();
        buscarLivros();
    } catch (error) {
        console.log(error);
        alert("Não foi possível conectar com a API");
    }
});

function sair() {
    localStorage.removeItem("usuario");
    localStorage.removeItem("token");
    window.location.href = "login.html";
}

document.getElementById("btnSair").addEventListener("click", sair);

buscarLivros();
