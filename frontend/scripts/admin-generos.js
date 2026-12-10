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

const tabelaGeneros = document.getElementById("tabelaGeneros");
const formGenero = document.getElementById("formGenero");
let todosGeneros = [];
let idEditando = null; // null = criando, numero = editando

async function buscarGeneros() {
    try {
        const response = await fetch(`${API}/generos`, {
            headers: { "Authorization": `Bearer ${token}` }
        });

        // token venceu ou é invalido
        if (response.status === 401) {
            sair();
            return;
        }

        if (!response.ok) {
            throw new Error("Erro ao buscar gêneros");
        }

        todosGeneros = await response.json();
        renderizarGeneros();
    } catch (error) {
        console.log(error);
        tabelaGeneros.innerHTML = `<tr><td colspan="2" class="mensagemVazia">Não foi possível carregar os gêneros.</td></tr>`;
    }
}

function renderizarGeneros() {
    tabelaGeneros.innerHTML = "";

    todosGeneros.forEach(i => {
        tabelaGeneros.innerHTML += `
        <tr>
            <td>${i.nome}</td>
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
    formGenero.reset();
    document.querySelector("#tituloModal").textContent = "Novo Gênero";
});

tabelaGeneros.addEventListener("click", async (event) => {

    if (event.target.dataset.editar) {
        const genero = todosGeneros.find(i => i.id == event.target.dataset.editar);
        idEditando = genero.id;

        document.querySelector("#tituloModal").textContent = "Editar Gênero";
        document.querySelector("#nome").value = genero.nome;

        bootstrap.Modal.getOrCreateInstance("#modalForm").show();
    }

    if (event.target.dataset.excluir) {
        if (!confirm("Tem certeza que quer excluir esse gênero?")) return;

        try {
            const response = await fetch(`${API}/generos/${event.target.dataset.excluir}`, {
                method: "DELETE",
                headers: { "Authorization": `Bearer ${token}` }
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.erro || data.mensagem || "Erro ao excluir gênero");
                return;
            }

            buscarGeneros();
        } catch (error) {
            console.log(error);
            alert("Não foi possível conectar com a API");
        }
    }
});

formGenero.addEventListener("submit", async (event) => {
    event.preventDefault();

    const genero = {
        nome: document.querySelector("#nome").value
    };

    const url = idEditando ? `${API}/generos/${idEditando}` : `${API}/generos`;
    const metodo = idEditando ? "PUT" : "POST";

    try {
        const response = await fetch(url, {
            method: metodo,
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify(genero)
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.erro || data.mensagem || "Erro ao salvar gênero");
            return;
        }

        bootstrap.Modal.getOrCreateInstance("#modalForm").hide();
        buscarGeneros();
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

buscarGeneros();
