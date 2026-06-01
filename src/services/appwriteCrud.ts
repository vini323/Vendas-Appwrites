import { ID, Permission, Query, Role } from "react-native-appwrite";
import { appwriteConfig, databases } from "@/src/lib/appwrite";
import { ensureAnonymousSession } from "@/src/services/auth";
import type {
  Cliente,
  Produto,
  SaleInput,
  Venda,
  Vendedor,
} from "@/src/types/entities";

/**
 * ====================================================================
 * CRUD Didático de Vendas - Appwrite Database
 * ====================================================================
 * 
 * Este arquivo demonstra as operações básicas com Appwrite:
 * - READ   (listDocuments) - Recupera documentos
 * - CREATE (createDocument) - Insere novo documento
 * - UPDATE (updateDocument) - Atualiza documento existente
 * - DELETE (deleteDocument) - Remove documento
 * 
 * Cada função inclui try/catch para capturar erros e contexto,
 * facilitando debug e compreensão de falhas de conexão.
 * ====================================================================
 */

/**
 * Extrai e normaliza a mensagem de erro do Appwrite para exibição ao usuário.
 * Detecta erros comuns (projeto pausado, não autenticado, etc).
 */
function getErrorMessage(error: any): string {
  if (error?.type === "project_paused") {
    return "Projeto pausado no Appwrite. Restaure-o no console.";
  }
  if (
    error?.type === "unauthorized" ||
    error?.type === "user_unauthorized" ||
    error?.code === 401
  ) {
    return "Não autenticado ou sem permissão. Verifique as regras de acesso e credenciais.";
  }
  if (
    error?.type === "permission_denied" ||
    error?.type === "user_permission_denied" ||
    error?.code === 403
  ) {
    return "Permissão negada. Verifique as regras de acesso.";
  }
  if (error?.message) {
    return error.message;
  }
  return "Erro desconhecido ao acessar Appwrite.";
}

async function withAppwriteAuth<T>(fn: () => Promise<T>): Promise<T> {
  await ensureAnonymousSession();
  return fn();
}

/**
 * Tenta converter o campo de itens em array, independente de como veio do banco.
 */
export function parseSaleItems(venda: Venda): string[] {
  const rawItems = venda[appwriteConfig.fields.saleItems as keyof Venda] ?? venda.itens ?? venda["itens[]"];

  if (Array.isArray(rawItems)) {
    return rawItems.map((item) => String(item));
  }

  if (typeof rawItems !== "string" || rawItems.trim() === "") {
    return [];
  }

  try {
    const parsed = JSON.parse(rawItems);
    if (Array.isArray(parsed)) {
      return parsed.map((item) => String(item));
    }
  } catch {
    // Se não for JSON válido, seguimos com fallback.
  }

  return rawItems
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export async function listClientes() {
  try {
    console.log("[CRUD] READ: Listando clientes...");
    const response = await withAppwriteAuth(() =>
      databases.listDocuments<Cliente>(
        appwriteConfig.databaseId,
        appwriteConfig.collections.clientes,
        [Query.orderDesc("$createdAt"), Query.limit(100)],
      ),
    );

    console.log(`[CRUD] READ OK: ${response.documents.length} clientes encontrados.`);
    return response.documents;
  } catch (err) {
    const message = getErrorMessage(err);
    console.error(`[CRUD] READ ERRO: ${message}`, err);
    // Re-lança para que o componente capte e trate
    const error = new Error(message);
    Object.assign(error, { original: err });
    throw error;
  }
}

/**
 * READ - Lista todos os produtos da collection.
 */
export async function listProdutos() {
  try {
    console.log("[CRUD] READ: Listando produtos...");
    const response = await withAppwriteAuth(() =>
      databases.listDocuments<Produto>(
        appwriteConfig.databaseId,
        appwriteConfig.collections.produtos,
        [Query.orderDesc("$createdAt"), Query.limit(100)],
      ),
    );

    console.log(`[CRUD] READ OK: ${response.documents.length} produtos encontrados.`);
    return response.documents;
  } catch (err) {
    const message = getErrorMessage(err);
    console.error(`[CRUD] READ ERRO: ${message}`, err);
    const error = new Error(message);
    Object.assign(error, { original: err });
    throw error;
  }
}

/**
 * READ - Lista todos os vendedores da collection.
 */
export async function listVendedores() {
  try {
    console.log("[CRUD] READ: Listando vendedores...");
    const response = await withAppwriteAuth(() =>
      databases.listDocuments<Vendedor>(
        appwriteConfig.databaseId,
        appwriteConfig.collections.vendedores,
        [Query.orderDesc("$createdAt"), Query.limit(100)],
      ),
    );

    console.log(`[CRUD] READ OK: ${response.documents.length} vendedores encontrados.`);
    return response.documents;
  } catch (err) {
    const message = getErrorMessage(err);
    console.error(`[CRUD] READ ERRO: ${message}`, err);
    const error = new Error(message);
    Object.assign(error, { original: err });
    throw error;
  }
}

export async function createCliente(input: { nome: string; telefone: string }) {
  const payload = {
    nome: input.nome,
    telefone: input.telefone,
  };

  try {
    console.log("[CRUD] CREATE: Inserindo novo cliente...", payload);
    const result = await withAppwriteAuth(() =>
      databases.createDocument(
        appwriteConfig.databaseId,
        appwriteConfig.collections.clientes,
        ID.unique(),
        payload,
        [Permission.read(Role.any()), Permission.write(Role.any())],
      ),
    );

    console.log(`[CRUD] CREATE OK: Cliente criado com ID ${result.$id}.`);
    return result;
  } catch (err) {
    const message = getErrorMessage(err);
    console.error(`[CRUD] CREATE ERRO: ${message}`, { err, payload });
    const error = new Error(message);
    Object.assign(error, { original: err });
    throw error;
  }
}

export async function createProduto(input: { nome: string; preco: string; imagem: string }) {
  const payload = {
    nome: input.nome,
    preco: input.preco,
    imagem: input.imagem,
  };

  try {
    console.log("[CRUD] CREATE: Inserindo novo produto...", payload);
    const result = await withAppwriteAuth(() =>
      databases.createDocument(
        appwriteConfig.databaseId,
        appwriteConfig.collections.produtos,
        ID.unique(),
        payload,
        [Permission.read(Role.any()), Permission.write(Role.any())],
      ),
    );

    console.log(`[CRUD] CREATE OK: Produto criado com ID ${result.$id}.`);
    return result;
  } catch (err) {
    const message = getErrorMessage(err);
    console.error(`[CRUD] CREATE ERRO: ${message}`, { err, payload });
    const error = new Error(message);
    Object.assign(error, { original: err });
    throw error;
  }
}

export async function createVendedor(input: { nome: string; telefone: string }) {
  const payload = {
    nome: input.nome,
    telefone: input.telefone,
  };

  try {
    console.log("[CRUD] CREATE: Inserindo novo vendedor...", payload);
    const result = await withAppwriteAuth(() =>
      databases.createDocument(
        appwriteConfig.databaseId,
        appwriteConfig.collections.vendedores,
        ID.unique(),
        payload,
        [Permission.read(Role.any()), Permission.write(Role.any())],
      ),
    );

    console.log(`[CRUD] CREATE OK: Vendedor criado com ID ${result.$id}.`);
    return result;
  } catch (err) {
    const message = getErrorMessage(err);
    console.error(`[CRUD] CREATE ERRO: ${message}`, { err, payload });
    const error = new Error(message);
    Object.assign(error, { original: err });
    throw error;
  }
}

/**
 * READ - Lista todas as vendas da collection.
 */
export async function listVendas() {
  try {
    console.log("[CRUD] READ: Listando vendas...");
    const response = await withAppwriteAuth(() =>
      databases.listDocuments<Venda>(
        appwriteConfig.databaseId,
        appwriteConfig.collections.vendas,
        [Query.orderDesc("$createdAt"), Query.limit(100)],
      ),
    );

    console.log(`[CRUD] READ OK: ${response.documents.length} vendas encontradas.`);
    return response.documents;
  } catch (err) {
    const message = getErrorMessage(err);
    console.error(`[CRUD] READ ERRO: ${message}`, err);
    const error = new Error(message);
    Object.assign(error, { original: err });
    throw error;
  }
}

/**
 * CREATE - Cria um novo documento de venda na collection.
 */
export async function createVenda(input: SaleInput) {
  const payload = {
    [appwriteConfig.fields.saleClient]: input.cliente,
    [appwriteConfig.fields.saleSeller]: input.vendedor,
    [appwriteConfig.fields.saleItems]: input.itens,
  };

  try {
    console.log("[CRUD] CREATE: Inserindo nova venda...", payload);
    const result = await withAppwriteAuth(() =>
      databases.createDocument<Venda>(
        appwriteConfig.databaseId,
        appwriteConfig.collections.vendas,
        ID.unique(),
        payload,
        [Permission.read(Role.any()), Permission.write(Role.any())],
      ),
    );

    console.log(`[CRUD] CREATE OK: Venda criada com ID ${result.$id}.`);
    return result;
  } catch (err) {
    const message = getErrorMessage(err);
    console.error(`[CRUD] CREATE ERRO: ${message}`, { err, payload });
    const error = new Error(message);
    Object.assign(error, { original: err });
    throw error;
  }
}

/**
 * UPDATE - Atualiza um documento de venda existente.
 */
export async function updateVenda(vendaId: string, input: SaleInput) {
  const payload = {
    [appwriteConfig.fields.saleClient]: input.cliente,
    [appwriteConfig.fields.saleSeller]: input.vendedor,
    [appwriteConfig.fields.saleItems]: input.itens,
  };

  try {
    console.log(`[CRUD] UPDATE: Atualizando venda ${vendaId}...`, payload);
    const result = await withAppwriteAuth(() =>
      databases.updateDocument<Venda>(
        appwriteConfig.databaseId,
        appwriteConfig.collections.vendas,
        vendaId,
        payload,
        [Permission.read(Role.any()), Permission.write(Role.any())],
      ),
    );

    console.log(`[CRUD] UPDATE OK: Venda ${vendaId} atualizada.`);
    return result;
  } catch (err) {
    const message = getErrorMessage(err);
    console.error(`[CRUD] UPDATE ERRO: ${message}`, { err, vendaId, payload });
    const error = new Error(message);
    Object.assign(error, { original: err });
    throw error;
  }
}

/**
 * DELETE - Remove um documento de venda da collection.
 */
export async function deleteVenda(vendaId: string) {
  try {
    console.log(`[CRUD] DELETE: Removendo venda ${vendaId}...`);
    const result = await withAppwriteAuth(() =>
      databases.deleteDocument(
        appwriteConfig.databaseId,
        appwriteConfig.collections.vendas,
        vendaId,
      ),
    );

    console.log(`[CRUD] DELETE OK: Venda ${vendaId} removida.`);
    return result;
  } catch (err) {
    const message = getErrorMessage(err);
    console.error(`[CRUD] DELETE ERRO: ${message}`, { err, vendaId });
    const error = new Error(message);
    Object.assign(error, { original: err });
    throw error;
  }
}

export async function deleteCliente(clienteId: string) {
  try {
    console.log(`[CRUD] DELETE: Removendo cliente ${clienteId}...`);
    const result = await withAppwriteAuth(() =>
      databases.deleteDocument(
        appwriteConfig.databaseId,
        appwriteConfig.collections.clientes,
        clienteId,
      ),
    );

    console.log(`[CRUD] DELETE OK: Cliente ${clienteId} removido.`);
    return result;
  } catch (err) {
    const message = getErrorMessage(err);
    console.error(`[CRUD] DELETE ERRO: ${message}`, { err, clienteId });
    const error = new Error(message);
    Object.assign(error, { original: err });
    throw error;
  }
}

export async function deleteProduto(produtoId: string) {
  try {
    console.log(`[CRUD] DELETE: Removendo produto ${produtoId}...`);
    const result = await withAppwriteAuth(() =>
      databases.deleteDocument(
        appwriteConfig.databaseId,
        appwriteConfig.collections.produtos,
        produtoId,
      ),
    );

    console.log(`[CRUD] DELETE OK: Produto ${produtoId} removido.`);
    return result;
  } catch (err) {
    const message = getErrorMessage(err);
    console.error(`[CRUD] DELETE ERRO: ${message}`, { err, produtoId });
    const error = new Error(message);
    Object.assign(error, { original: err });
    throw error;
  }
}

export async function deleteVendedor(vendedorId: string) {
  try {
    console.log(`[CRUD] DELETE: Removendo vendedor ${vendedorId}...`);
    const result = await withAppwriteAuth(() =>
      databases.deleteDocument(
        appwriteConfig.databaseId,
        appwriteConfig.collections.vendedores,
        vendedorId,
      ),
    );

    console.log(`[CRUD] DELETE OK: Vendedor ${vendedorId} removido.`);
    return result;
  } catch (err) {
    const message = getErrorMessage(err);
    console.error(`[CRUD] DELETE ERRO: ${message}`, { err, vendedorId });
    const error = new Error(message);
    Object.assign(error, { original: err });
    throw error;
  }
}
