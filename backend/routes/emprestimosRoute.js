const express = require("express");
const router = express.Router();
const emprestimosController = require("../controllers/emprestimosController");
const autenticacao = require("../middleware/autenticacaoMiddleware");
const autorizacao = require("../middleware/autorizacaoMiddleware");

// usuario ve, cria e devolve os proprios emprestimos (o controller confere de quem é)
router.get("/", autenticacao, emprestimosController.buscarEmprestimos);
router.get("/:id", autenticacao, emprestimosController.buscarEmprestimosPorId);
router.post("/", autenticacao, emprestimosController.criarEmprestimos);
router.delete("/:id", autenticacao, emprestimosController.excluirEmprestimos);

// editar so admin
router.put("/:id", autenticacao, autorizacao("admin"), emprestimosController.editarEmprestimos);

module.exports = router;
