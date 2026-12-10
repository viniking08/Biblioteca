const express = require("express");
const router = express.Router();

const usuariosController = require("../controllers/usuariosController");
const autenticacao = require("../middleware/autenticacaoMiddleware");
const autorizacao = require("../middleware/autorizacaoMiddleware");

// cadastro e login ficam em /auth

// gerenciar usuarios (so admin)
router.get("/", autenticacao, autorizacao("admin"), usuariosController.listar);
router.get("/:id", autenticacao, autorizacao("admin"), usuariosController.buscar);
router.put("/:id", autenticacao, autorizacao("admin"), usuariosController.editar);
router.delete("/:id", autenticacao, autorizacao("admin"), usuariosController.excluir);

module.exports = router;
