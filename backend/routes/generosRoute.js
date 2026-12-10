const express = require("express");
const router = express.Router();
const generosController = require("../controllers/generosController");
const autenticacao = require("../middleware/autenticacaoMiddleware");
const autorizacao = require("../middleware/autorizacaoMiddleware");

// consultar (qualquer usuario logado)
router.get("/", autenticacao, generosController.buscarGeneros);
router.get("/:id", autenticacao, generosController.buscarGenerosPorId);

// gerenciar (so admin)
router.post("/", autenticacao, autorizacao("admin"), generosController.criarGeneros);
router.put("/:id", autenticacao, autorizacao("admin"), generosController.editarGeneros);
router.delete("/:id", autenticacao, autorizacao("admin"), generosController.excluirGeneros);

module.exports = router;
