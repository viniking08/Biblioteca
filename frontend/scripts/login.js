const API = "http://localhost:3033";

const formLogin = document.getElementById("formLogin");
const mensagemErro = document.getElementById("mensagemErro");

formLogin.addEventListener("submit", async (event) => {
    event.preventDefault(); // nao deixa a pagina recarregar
    mensagemErro.textContent = "";

    const email = document.getElementById("email").value;
    const senha = document.getElementById("senha").value;

    try {
        const response = await fetch(`${API}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, senha })
        });

        const data = await response.json();

        if (!response.ok) {
            mensagemErro.textContent = data.erro || "Erro ao fazer login";
            return;
        }

        // guarda o token e o usuario pra usar nas outras paginas
        localStorage.setItem("token", data.token);
        localStorage.setItem("usuario", JSON.stringify(data.usuario));

        // admin vai pro painel, usuario vai pro inicio
        if (data.usuario.tipo === "admin") {
            window.location.href = "admin-autores.html";
        } else {
            window.location.href = "inicio.html";
        }
    } catch (error) {
        console.log(error);
        mensagemErro.textContent = "Não foi possível conectar com a API";
    }
});
