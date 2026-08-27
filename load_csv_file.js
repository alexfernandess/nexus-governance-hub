import xlsx from 'xlsx';
import Database from 'better-sqlite3';
import fs from 'fs';

const db = new Database('huproject.db', { verbose: console.log });

// Ler o CSV com xlsx para resolver problemas de quebra de linha em aspas
const filePath = 'src/data/Contato Gestores TI e substitutos  - SGTI.csv';
const fileData = fs.readFileSync(filePath, 'utf8');
const workbook = xlsx.read(fileData, { type: 'string' });
const sheetName = workbook.SheetNames[0];
const worksheet = workbook.Sheets[sheetName];

// Converter para JSON, array de arrays (header=1)
const rawData = xlsx.utils.sheet_to_json(worksheet, { header: 1 });

const stmt = db.prepare(`
  INSERT INTO gestores_ti (
    regiao, uf, cidade, sigla, nome_unidade, superintendente,
    chefe_titular, email_titular, celular_titular, chefe_substituto, email_substituto
  ) VALUES (
    @regiao, @uf, @cidade, @sigla, @nome_unidade, '',
    @chefe_titular, @email_titular, @celular_titular, @chefe_substituto, @email_substituto
  )
  ON CONFLICT(sigla) DO UPDATE SET
    chefe_titular=excluded.chefe_titular,
    email_titular=excluded.email_titular,
    celular_titular=excluded.celular_titular,
    chefe_substituto=excluded.chefe_substituto,
    email_substituto=excluded.email_substituto,
    nome_unidade=excluded.nome_unidade;
`);

const cleanStr = (s) => (s ? String(s).trim() : '');

const insertMany = db.transaction((rows) => {
  let count = 0;
  // Pular o cabeçalho
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (!row || row.length < 5) continue;

    // Mapeamento baseado no cabeçalho do CSV:
    // 0: #, 1: Região, 2: UF, 3: Cidade, 4: HU, 5: Nome, 6: Chefia SETISD, 7: Data, 8: E-mail, 9: Celular, 10: Fixo, 11: Chefe Substituto, 12: E-mail, 13: Celular, 14: Fixo
    const sigla = cleanStr(row[4]);
    if (!sigla) continue;

    const regiao = cleanStr(row[1]);
    const uf = cleanStr(row[2]);
    const cidade = cleanStr(row[3]);
    const nome_unidade = cleanStr(row[5]);
    const chefe_titular = cleanStr(row[6]);
    const email_titular = cleanStr(row[8]);
    const celular_titular = cleanStr(row[9]);
    const chefe_substituto = cleanStr(row[11]);
    const email_substituto = cleanStr(row[12]);

    const result = stmt.run({
        regiao, uf, cidade, sigla, nome_unidade,
        chefe_titular, email_titular, celular_titular,
        chefe_substituto, email_substituto
    });
    if (result.changes > 0) count++;
  }
  return count;
});

const total = insertMany(rawData);
console.log(`✅ Carga do CSV finalizada: ${total} registros processados (inseridos/atualizados).`);

db.close();
