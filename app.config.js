const dotenv = require("dotenv");

dotenv.config();

module.exports = ({ config }) => ({
  ...config,
  extra: {
    ...config.extra,
    appwriteEndpoint: process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT ?? "",
    appwriteProjectId: process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID ?? "",
    appwriteDatabaseId: process.env.EXPO_PUBLIC_APPWRITE_DATABASE_ID ?? "",
    appwriteCollectionClientes: process.env.EXPO_PUBLIC_APPWRITE_COLLECTION_CLIENTES ?? "",
    appwriteCollectionProdutos: process.env.EXPO_PUBLIC_APPWRITE_COLLECTION_PRODUTOS ?? "",
    appwriteCollectionVendedores: process.env.EXPO_PUBLIC_APPWRITE_COLLECTION_VENDEDORES ?? "",
    appwriteCollectionVendas: process.env.EXPO_PUBLIC_APPWRITE_COLLECTION_VENDAS ?? "",
    appwriteFieldSaleClient: process.env.EXPO_PUBLIC_APPWRITE_FIELD_SALE_CLIENT ?? "cliente",
    appwriteFieldSaleSeller: process.env.EXPO_PUBLIC_APPWRITE_FIELD_SALE_SELLER ?? "vendedor",
    appwriteFieldSaleItems: process.env.EXPO_PUBLIC_APPWRITE_FIELD_SALE_ITEMS ?? "itens",
  },
});
