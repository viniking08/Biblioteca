const jwt = require('jsonwebtoken');
const usuariosModel = require('../models/usuariosModel');
const { criptografar } = require('../utils/crypto/criptografia');
const { gerarHashSenha, verificarHashSenha } = require('../utils/crypto/hash');

async function cadastrar(req, res) {
    try {
        const { cpf, senha, nomeCompleto, dataNascimento, email, telefone } = req.body;

        if (!cpf || !senha || !nomeCompleto || !dataNascimento || !email || !telefone) {
            return res.status(400).json({
                erro: "Preencha todos os campos"
            });
        };

        const { iv, tag, valorCriptografado } = criptografar(cpf);
        const { salt, hash } = await gerarHashSenha(senha);

        const usuario = await usuariosModel.criar({
            cpf: valorCriptografado,
            cpfIv: iv,
            cpfTag: tag,
            nomeCompleto,
            dataNascimento,
            email,
            telefone,
            senhaHash: hash,
            senhaSalt: salt
        });

        res.status(201).json({
            mensagem: "Usuário criado com sucesso",
            usuario: {
                id: usuario.id,
                nomeCompleto: nomeCompleto,
                email: email,
                tipo: "usuario"
            }
        });
    } catch (erro) {
        console.error("Erro ao cadastrar usuário:\n", erro);

        if (erro.code == "ER_DUP_ENTRY") {
            return res.status(409).json({
                erro: "E-mail ou telefone já cadastrados"
            });
        };

        res.status(500).json({ erro: "Erro ao cadastrar usuário" });
    }
};

async function login(req, res) {
    try {
        const { email, senha } = req.body;

        const usuario = await usuariosModel.buscarPorEmail(email);

        if (!usuario) {
            return res.status(401).json({
                erro: "E-mail ou senha incorretos"
            });
        };

        const senhaCorreta = await verificarHashSenha(senha, {
            saltArmazenado: usuario.senhaSalt,
            senhaHashGuardado: usuario.senhaHash
        });

        if (!senhaCorreta) {
            return res.status(401).json({
                erro: "E-mail ou senha incorretos"
            });
        };

        // o id vai no subject e o tipo no payload
        const token = jwt.sign(
            { tipo: usuario.tipo },
            process.env.JWT_SECRET,
            {
                subject: String(usuario.id),
                expiresIn: process.env.JWT_EXPIRES_IN
            }
        );

        res.status(200).json({
            mensagem: "Login feito com sucesso",
            token,
            usuario: {
                id: usuario.id,
                nomeCompleto: usuario.nomeCompleto,
                email: usuario.email,
                tipo: usuario.tipo
            }
        });
    } catch (erro) {
        console.error("Erro ao fazer login:\n", erro);

        res.status(500).json({ erro: "Erro ao fazer login" });
    }
};

module.exports = {
    cadastrar,
    login
};
