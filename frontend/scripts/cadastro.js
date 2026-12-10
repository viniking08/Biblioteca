const API = "http://localhost:3033";

const formCadastro = document.getElementById("formCadastro");
const mensagemErro = document.getElementById("mensagemErro");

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

formCadastro.addEventListener("submit", async (event) => {
    event.preventDefault();
    mensagemErro.textContent = "";

    const novoUsuario = {
        nomeCompleto: document.getElementById("nomeCompleto").value,
        email: document.getElementById("email").value,
        senha: document.getElementById("senha").value,
        cpf: document.getElementById("cpf").value,
        telefone: document.getElementById("telefone").value.replace(/\D/g, ""), // tira tudo que nao for numero
        dataNascimento: document.getElementById("dataNascimento").value
    };

    try {
        const response = await fetch(`${API}/auth/cadastrar`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(novoUsuario)
        });

        const data = await response.json();

        if (!response.ok) {
            mensagemErro.textContent = data.erro || "Erro ao cadastrar";
            return;
        }

        alert("Conta criada! Agora é só fazer login.");
        window.location.href = "login.html";
    } catch (error) {
        console.log(error);
        mensagemErro.textContent = "Não foi possível conectar com a API";
    }
});
