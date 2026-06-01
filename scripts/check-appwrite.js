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
  const collections = {
    clientes: env.EXPO_PUBLIC_APPWRITE_COLLECTION_CLIENTES || 'cliente',
    produtos: env.EXPO_PUBLIC_APPWRITE_COLLECTION_PRODUTOS || 'produto',
    vendedores: env.EXPO_PUBLIC_APPWRITE_COLLECTION_VENDEDORES || 'vendedor',
    vendas: env.EXPO_PUBLIC_APPWRITE_COLLECTION_VENDAS || 'venda',
  };

  if (!endpoint || !projectId || !databaseId) {
    console.error('Missing required .env variables. Found:', { endpoint, projectId, databaseId });
    process.exit(2);
  }

  console.log('Using endpoint:', endpoint);
  console.log('Project ID:', projectId);
  console.log('Database ID:', databaseId);
  console.log('Collections to check:', collections);

  let Appwrite;
  try {
    Appwrite = require('appwrite');
  } catch (err) {
    console.error('Could not require("appwrite"). Run `npm install` first.');
    console.error(err);
    process.exit(3);
  }

  const { Client, Databases } = Appwrite;
  const client = new Client()
    .setEndpoint(endpoint)
    .setProject(projectId);

  const databases = new Databases(client);

  for (const [name, collectionId] of Object.entries(collections)) {
    try {
      console.log(`\nListing ${name} (collectionId=${collectionId}) ...`);
      const res = await databases.listDocuments(databaseId, collectionId);
      console.log(`${name} -> documents:`, (res && res.documents) ? res.documents.slice(0, 5) : res);
    } catch (err) {
      console.error(`${name} -> ERROR:`, err);
    }
  }

  console.log('\nDone.');
})();
