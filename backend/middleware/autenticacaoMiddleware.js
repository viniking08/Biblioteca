const dotenv = require('dotenv');
dotenv.config();

const jwt = require('jsonwebtoken');
const usuariosModel = require('../models/usuariosModel');

async function autenticacao(req, res, next) {
    try {
        const authorization = req.headers.authorization;

        if (!authorization) {
            return res.status(401).json({
                erro: "Acesso não autorizado. Token não informado"
            });
        };

        // vem no formato "Bearer token"
        const [tipo, token] = authorization.split(" ");

        const dadosToken = jwt.verify(
            token,
            process.env.JWT_SECRET,
            {
                algorithms: ["HS256"]
            }
        );

        const usuario = await usuariosModel.buscarPorId(Number(dadosToken.sub));

        if (!usuario) {
            return res.status(404).json({
                erro: "Usuário não encontrado"
            });
        };

        // deixa o usuario disponivel pros controllers
        req.usuario = {
            id: usuario.id,
            tipo: usuario.tipo
        };

        next();
    } catch (erro) {
        // token vencido ou token falso/mal formatado
        if (erro.name === "TokenExpiredError" || erro.name === "JsonWebTokenError") {
            return res.status(401).json({
                erro: "Token inválido ou expirado"
            });
        };

        console.error("Erro interno na autenticação:\n", erro);

        return res.status(500).json({
            erro: "Erro interno na autenticação"
        });
    };
};

module.exports = autenticacao;
