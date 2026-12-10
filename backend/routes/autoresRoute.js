const express = require("express");
const router = express.Router();
const autoresController = require("../controllers/autoresController");
const autenticacao = require("../middleware/autenticacaoMiddleware");
const autorizacao = require("../middleware/autorizacaoMiddleware");

// consultar (qualquer usuario logado)
router.get("/", autenticacao, autoresController.buscarAutores);
router.get("/:id", autenticacao, autoresController.buscarAutoresPorId);
router.get("/:id/livros", autenticacao, autoresController.buscarLivrosAutor);

// gerenciar (so admin)
router.post("/", autenticacao, autorizacao("admin"), autoresController.criarAutores);
router.put("/:id", autenticacao, autorizacao("admin"), autoresController.editarAutores);
router.delete("/:id", autenticacao, autorizacao("admin"), autoresController.excluirAutores);

module.exports = router;
