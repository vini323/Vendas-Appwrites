import Constants from "expo-constants";
import { Account, Client, Databases } from "react-native-appwrite";

const extra = Constants.expoConfig?.extra ?? {};

/**
 * Configurações centralizadas do Appwrite.
 * Mantemos em um único lugar para facilitar manutenção e estudos.
 */
export const appwriteConfig = {
  endpoint:
    String(extra.appwriteEndpoint ?? process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT ?? ""),
  projectId:
    String(extra.appwriteProjectId ?? process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID ?? ""),
  databaseId:
    String(extra.appwriteDatabaseId ?? process.env.EXPO_PUBLIC_APPWRITE_DATABASE_ID ?? "69fe677b000eaf040cbf"),
  collections: {
    clientes: String(extra.appwriteCollectionClientes ?? process.env.EXPO_PUBLIC_APPWRITE_COLLECTION_CLIENTES ?? "cliente"),
    produtos: String(extra.appwriteCollectionProdutos ?? process.env.EXPO_PUBLIC_APPWRITE_COLLECTION_PRODUTOS ?? "produto"),
    vendedores: String(extra.appwriteCollectionVendedores ?? process.env.EXPO_PUBLIC_APPWRITE_COLLECTION_VENDEDORES ?? "vendedor"),
    vendas: String(extra.appwriteCollectionVendas ?? process.env.EXPO_PUBLIC_APPWRITE_COLLECTION_VENDAS ?? "venda"),
  },
  fields: {
    saleClient:
      String(extra.appwriteFieldSaleClient ?? process.env.EXPO_PUBLIC_APPWRITE_FIELD_SALE_CLIENT ?? "cliente"),
    saleSeller:
      String(extra.appwriteFieldSaleSeller ?? process.env.EXPO_PUBLIC_APPWRITE_FIELD_SALE_SELLER ?? "vendedor"),
    // Caso no seu Appwrite esteja como "itens[]", ajuste no .env.
    saleItems:
      String(extra.appwriteFieldSaleItems ?? process.env.EXPO_PUBLIC_APPWRITE_FIELD_SALE_ITEMS ?? "itens"),
  },
};

/**
 * Cliente principal para chamadas HTTP ao Appwrite.
 */
export const appwriteClient = new Client()
  .setEndpoint(appwriteConfig.endpoint)
  .setProject(appwriteConfig.projectId);

export const account = new Account(appwriteClient);

/**
 * SDK de Database com operações de CRUD.
 */
export const databases = new Databases(appwriteClient);
