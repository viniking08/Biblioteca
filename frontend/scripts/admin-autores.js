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

const tabelaAutores = document.getElementById("tabelaAutores");
const formAutor = document.getElementById("formAutor");
let todosAutores = [];
let idEditando = null; // null = criando, numero = editando

async function buscarAutores() {
    try {
        const response = await fetch(`${API}/autores`, {
            headers: { "Authorization": `Bearer ${token}` }
        });

        // token venceu ou é invalido
        if (response.status === 401) {
            sair();
            return;
        }

        if (!response.ok) {
            throw new Error("Erro ao buscar autores");
        }

        todosAutores = await response.json();
        renderizarAutores();
    } catch (error) {
        console.log(error);
        tabelaAutores.innerHTML = `<tr><td colspan="2" class="mensagemVazia">Não foi possível carregar os autores.</td></tr>`;
    }
}

function renderizarAutores() {
    tabelaAutores.innerHTML = "";

    todosAutores.forEach(i => {
        tabelaAutores.innerHTML += `
        <tr>
            <td>${i.nome_completo}</td>
            <td class="colunaAcoes">
                <i class="bi bi-pencil"></i><button class="btnAcao" data-editar="${i.id}">Editar</button>
                <i class="bi bi-trash"></i><button class="btnAcao" data-excluir="${i.id}">Excluir</button>
            </td>
        </tr>
        `
    })
}

// botao novo limpa o formulario
document.getElementById("btnNovo").addEventListener("click", () => {
    idEditando = null;
    formAutor.reset();
    document.querySelector("#tituloModal").textContent = "Novo Autor";
});

tabelaAutores.addEventListener("click", async (event) => {

    if (event.target.dataset.editar) {
        const autor = todosAutores.find(i => i.id == event.target.dataset.editar);
        idEditando = autor.id;

        document.querySelector("#tituloModal").textContent = "Editar Autor";
        document.querySelector("#nomeCompleto").value = autor.nome_completo;
        document.querySelector("#nacionalidade").value = autor.nacionalidade;
        document.querySelector("#dataNascimento").value = autor.data_nascimento ? autor.data_nascimento.slice(0, 10) : "";

        bootstrap.Modal.getOrCreateInstance("#modalForm").show();
    }

    if (event.target.dataset.excluir) {
        if (!confirm("Tem certeza que quer excluir esse autor?")) return;

        try {
            const response = await fetch(`${API}/autores/${event.target.dataset.excluir}`, {
                method: "DELETE",
                headers: { "Authorization": `Bearer ${token}` }
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.erro || data.mensagem || "Erro ao excluir autor");
                return;
            }

            buscarAutores();
        } catch (error) {
            console.log(error);
            alert("Não foi possível conectar com a API");
        }
    }
});

formAutor.addEventListener("submit", async (event) => {
    event.preventDefault();

    const autor = {
        nome_completo: document.querySelector("#nomeCompleto").value,
        nacionalidade: document.querySelector("#nacionalidade").value,
        data_nascimento: document.querySelector("#dataNascimento").value || null
    };

    // se tiver editando usa PUT, se nao POST
    const url = idEditando ? `${API}/autores/${idEditando}` : `${API}/autores`;
    const metodo = idEditando ? "PUT" : "POST";

    try {
        const response = await fetch(url, {
            method: metodo,
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify(autor)
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.erro || data.mensagem || "Erro ao salvar autor");
            return;
        }

        bootstrap.Modal.getOrCreateInstance("#modalForm").hide();
        buscarAutores();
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

buscarAutores();
