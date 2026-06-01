const fs = require('fs');
const path = require('path');

function loadEnv(file = path.resolve(__dirname, '..', '.env')) {
  if (!fs.existsSync(file)) return {};
  const src = fs.readFileSync(file, 'utf8');
  const lines = src.split(/\r?\n/);
  const env = {};

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const idx = trimmed.indexOf('=');
    if (idx === -1) continue;
    const key = trimmed.slice(0, idx).trim();
    let val = trimmed.slice(idx + 1).trim();
    if (val.startsWith('"') && val.endsWith('"')) val = val.slice(1, -1);
    env[key] = val;
  }

  return env;
}

(async function main() {
  const env = loadEnv();
  const endpoint = env.EXPO_PUBLIC_APPWRITE_ENDPOINT;
  const projectId = env.EXPO_PUBLIC_APPWRITE_PROJECT_ID;
  const databaseId = env.EXPO_PUBLIC_APPWRITE_DATABASE_ID;
  const apiKey = process.env.APPWRITE_API_KEY || env.APPWRITE_API_KEY;

  const collections = {
    clientes: env.EXPO_PUBLIC_APPWRITE_COLLECTION_CLIENTES || 'cliente',
    produtos: env.EXPO_PUBLIC_APPWRITE_COLLECTION_PRODUTOS || 'produto',
    vendedores: env.EXPO_PUBLIC_APPWRITE_COLLECTION_VENDEDORES || 'vendedor',
    vendas: env.EXPO_PUBLIC_APPWRITE_COLLECTION_VENDAS || 'venda',
  };

  if (!endpoint || !projectId || !databaseId) {
    console.error('Missing required Appwrite config in .env.');
    console.error({ endpoint, projectId, databaseId });
    process.exit(1);
  }

  if (!apiKey) {
    console.error('Missing Appwrite API key. Set APPWRITE_API_KEY in environment or .env.');
    process.exit(1);
  }

  console.log('Appwrite permission updater starting...');
  console.log('Endpoint:', endpoint);
  console.log('Project ID:', projectId);
  console.log('Database ID:', databaseId);
  console.log('Using API key from environment variable APPWRITE_API_KEY');

  let Appwrite;
  try {
    Appwrite = require('appwrite');
  } catch (error) {
    console.error('Could not require("appwrite"). Run `npm install` first.');
    console.error(error);
    process.exit(1);
  }

  const { Client, Databases, Permission, Role } = Appwrite;
  const client = new Client()
    .setEndpoint(endpoint)
    .setProject(projectId)
    .setDevKey(apiKey);

  const databases = new Databases(client);

  const updates = [
    {
      name: 'clientes',
      collectionId: collections.clientes,
      permissions: [Permission.read(Role.any()), Permission.write(Role.any())],
      documentSecurity: false,
    },
    {
      name: 'produtos',
      collectionId: collections.produtos,
      permissions: [Permission.read(Role.any()), Permission.write(Role.any())],
      documentSecurity: false,
    },
    {
      name: 'vendedores',
      collectionId: collections.vendedores,
      permissions: [Permission.read(Role.any()), Permission.write(Role.any())],
      documentSecurity: false,
    },
    {
      name: 'vendas',
      collectionId: collections.vendas,
      permissions: [
        Permission.read(Role.any()),
        Permission.write(Role.any()),
      ],
      documentSecurity: false,
    },
  ];

  for (const update of updates) {
    try {
      console.log(`\nUpdating collection ${update.name} (${update.collectionId})...`);
      const collection = await databases.getCollection(databaseId, update.collectionId);
      console.log(`- Current collection name: ${collection.name}`);
      await databases.updateCollection({
        databaseId,
        collectionId: update.collectionId,
        permissions: update.permissions,
        documentSecurity: update.documentSecurity,
      });
      console.log(`✔ Updated ${update.name} with public read access${update.name === 'vendas' ? ' and write access' : ''}.`);
    } catch (error) {
      console.error(`✖ Failed to update collection ${update.name}:`, error);
      process.exit(1);
    
  }

  console.log('\nPermission update complete.');
  process.exit(0);
})();
