import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const content = fs.readFileSync(filePath, "utf8");
  const env = {};

  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx <= 0) continue;

    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    val = val.replace(/^["']|["']$/g, "");
    env[key] = val;
  }

  return env;
}

function sanitizeHttpUrl(url) {
  if (!url || typeof url !== "string") return "";
  const trimmed = url.trim();
  if (!trimmed) return "";

  if (/^file:/i.test(trimmed) || /^javascript:/i.test(trimmed)) {
    return "";
  }

  const candidate =
    /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
    return "";
  } catch {
    return "";
  }
}

async function main() {
  const root = process.cwd();
  const envData = {
    ...loadEnvFile(path.join(root, ".env")),
    ...loadEnvFile(path.join(root, ".env.local")),
  };

  const sourceUri = (process.env.MONGODB_URI || envData.MONGODB_URI || "")
    .trim()
    .replace(/^["']|["']$/g, "");
  const targetUri = (
    process.env.TARGET_MONGODB_URI ||
    envData.TARGET_MONGODB_URI ||
    ""
  )
    .trim()
    .replace(/^["']|["']$/g, "");

  const isCheckOnly = process.argv.includes("--check");

  if (!sourceUri) {
    console.error("Erro: MONGODB_URI não encontrada em .env ou .env.local.");
    process.exit(1);
  }

  console.log("Conectando ao MongoDB...");
  const conn = await mongoose.createConnection(sourceUri).asPromise();
  const db = conn.db;
  const giftsCol = db.collection("gifts");

  const total = await giftsCol.countDocuments();
  const reserved = await giftsCol.countDocuments({ isReserved: true });
  const allGifts = await giftsCol.find({}).toArray();

  const invalidUrls = allGifts.filter(
    (g) => g.exampleUrl && sanitizeHttpUrl(g.exampleUrl) !== g.exampleUrl
  );

  console.log(`Banco conectado: ${db.databaseName}`);
  console.log(`Total de presentes: ${total} (Reservados: ${reserved})`);
  console.log(`Links inválidos/file:// encontrados: ${invalidUrls.length}`);

  if (invalidUrls.length > 0) {
    for (const item of invalidUrls) {
      console.log(` - "${item.name}": ${item.exampleUrl}`);
    }
  }

  if (isCheckOnly) {
    await conn.close();
    return;
  }

  // 1. Limpar URLs inválidas (ex: file:///) no banco atual
  let fixedCount = 0;
  for (const item of invalidUrls) {
    const cleanUrl = sanitizeHttpUrl(item.exampleUrl);
    await giftsCol.updateOne(
      { _id: item._id },
      { $set: { exampleUrl: cleanUrl } }
    );
    fixedCount++;
  }
  if (fixedCount > 0) {
    console.log(`${fixedCount} link(s) inválido(s) corrigido(s).`);
  }

  // 2. Se TARGET_MONGODB_URI foi informada, migrar todos os documentos para o banco de destino
  if (targetUri && targetUri !== sourceUri) {
    console.log("Migrando documentos para TARGET_MONGODB_URI...");
    const targetConn = await mongoose.createConnection(targetUri).asPromise();
    const targetCol = targetConn.db.collection("gifts");
    const targetCount = await targetCol.countDocuments();

    if (targetCount > 0) {
      console.log(
        `O banco de destino (${targetConn.db.databaseName}) já possui ${targetCount} itens. Nenhuma duplicação foi feita.`
      );
    } else if (allGifts.length > 0) {
      const sanitizedDocs = allGifts.map((doc) => ({
        ...doc,
        exampleUrl: sanitizeHttpUrl(doc.exampleUrl),
      }));
      await targetCol.insertMany(sanitizedDocs);
      console.log(
        `${sanitizedDocs.length} presentes migrados para ${targetConn.db.databaseName} com sucesso!`
      );
    }
    await targetConn.close();
  }

  await conn.close();
  console.log("Migration concluída.");
}

main().catch((err) => {
  console.error("Falha na migration:", err.message);
  process.exit(1);
});
