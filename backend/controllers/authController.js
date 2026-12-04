const jwt = require('jsonwebtoken');
const usuariosModel = require('../models/usuariosModel');
const { criptografar } = require('../utils/crypto/criptografia');
const { gerarHash, verificarHash } = require('../utils/crypto/hash');

async function cadastrar(req, res) {
        try {
        const { cpf, senha, nomeCompleto, dataNascimento, email, telefone } = req.body;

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
        const id = await usuariosModel.criar(dadosUsuario)

        res.status(201).json({
            mensagem: "Usuário criado com sucesso",
            usuario: {
                id,
                nomeCompleto: nomeCompleto,
                email: email,
                tipo: "usuario"
            }
        })
    } catch (erro) {
        
        if(erro.code ==  "ER_DUP_ENTRY") {
            return res.status(409).json({
                erro: "E-mail ou telefone já cadastrados"
            });
        };
        res.status(500).json({ erro: "Erro ao cadastrar usuário" });

    }
};

async function login(req, res) {
    
};

module.exports = {
    cadastrar,
    login
};