const express = require("express");
const router = express.Router();
const livrosController = require("../controllers/livrosController");
const autenticacao = require("../middleware/autenticacaoMiddleware");
const autorizacao = require("../middleware/autorizacaoMiddleware");

// consultar (qualquer usuario logado)
router.get("/", autenticacao, livrosController.buscarLivros);
router.get("/:id", autenticacao, livrosController.buscarLivrosPorId);
router.get("/:id/emprestimos", autenticacao, autorizacao("admin"), livrosController.emprestimoLivro);

// gerenciar (so admin)
router.post("/", autenticacao, autorizacao("admin"), livrosController.criarLivros);
router.put("/:id", autenticacao, autorizacao("admin"), livrosController.editarLivros);
router.delete("/:id", autenticacao, autorizacao("admin"), livrosController.excluirLivros);

module.exports = router;
