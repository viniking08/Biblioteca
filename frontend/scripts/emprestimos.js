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

const emprestimosGrid = document.getElementById("emprestimosGrid");
const pesquisa = document.getElementById("pesquisa");
let meusEmprestimos = [];
let todosLivros = [];

function capaLivro(isbn) {
    return `https://covers.openlibrary.org/b/isbn/${isbn.replaceAll("-", "")}-L.jpg?default=false`;
}

// a api manda a data tipo 2026-09-01T03:00:00.000Z, aqui deixa 01/09/2026
function formatarData(data) {
    return new Date(data).toLocaleDateString("pt-BR", { timeZone: "UTC" });
}

async function buscarEmprestimos() {
    try {
        // busca os dois juntos pq precisa do livro de cada emprestimo
        const [respostaEmprestimos, respostaLivros] = await Promise.all([
            fetch(`${API}/emprestimos`, {
                headers: { "Authorization": `Bearer ${token}` }
            }),
            fetch(`${API}/livros`, {
                headers: { "Authorization": `Bearer ${token}` }
            })
        ]);

        if (respostaEmprestimos.status === 401) {
            sair();
            return;
        }

        if (!respostaEmprestimos.ok || !respostaLivros.ok) {
            throw new Error("Erro ao buscar empréstimos");
        }

        const emprestimos = await respostaEmprestimos.json();
        todosLivros = await respostaLivros.json();

        // a api ja devolve so os emprestimos do usuario logado
        meusEmprestimos = emprestimos;

        renderizarEmprestimos(meusEmprestimos);
    } catch (error) {
        console.log(error);
        emprestimosGrid.innerHTML = `<p class="mensagemVazia">Não foi possível carregar os empréstimos.</p>`;
    }
}

function renderizarEmprestimos(emprestimos) {
    emprestimosGrid.innerHTML = "";

    if (emprestimos.length === 0) {
        emprestimosGrid.innerHTML = `<p class="mensagemVazia">Nenhum empréstimo por aqui.</p>`;
        return;
    }

    emprestimos.forEach(i => {
        const livro = todosLivros.find(l => l.id === i.livros_id);

        emprestimosGrid.innerHTML += `
        <div class="cardEmprestimo">
            <p>Data de Empréstimo: ${formatarData(i.data_emprestimos)}</p>
            <div class="fundoCapa">
                <img src="${livro ? capaLivro(livro.isbn) : ""}" alt="${livro ? livro.titulo : ""}" onerror="this.src='../img/sem-capa.png'">
            </div>
            <p>${livro ? livro.titulo : "Livro não encontrado"}</p>
            <p>Prazo de Devolução: ${formatarData(i.data_devolucao)}</p>
            <button class="btnRosa" data-emprestimo="${i.id}">Devolver</button>
        </div>
        `
    })
}

pesquisa.addEventListener("input", () => {
    const texto = pesquisa.value.toLowerCase();

    const filtrados = meusEmprestimos.filter(i => {
        const livro = todosLivros.find(l => l.id === i.livros_id);
        return livro && livro.titulo.toLowerCase().includes(texto);
    });

    renderizarEmprestimos(filtrados);
});

emprestimosGrid.addEventListener("click", async (event) => { // so funciona no botao devolver
    if (event.target.dataset.emprestimo) {
        const id = event.target.dataset.emprestimo;

        try {
            const response = await fetch(`${API}/emprestimos/${id}`, {
                method: "DELETE",
                headers: { "Authorization": `Bearer ${token}` }
            });

            const data = await response.json();

            if (!response.ok) {
                mostrarAviso(data.erro || data.mensagem || "Erro ao devolver", "erro");
                return;
            }

            mostrarAviso("Livro devolvido!", "sucesso");
            buscarEmprestimos(); // atualiza a lista
        } catch (error) {
            console.log(error);
            mostrarAviso("Não foi possível conectar com a API", "erro");
        }
    }
});

function sair() {
    localStorage.removeItem("usuario");
    localStorage.removeItem("token");
    window.location.href = "login.html";
}

document.getElementById("btnSair").addEventListener("click", sair);

buscarEmprestimos();