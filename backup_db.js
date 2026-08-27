import fs from 'fs';
import path from 'path';

const dbName = 'huproject.db';
const sourcePath = path.resolve(dbName);
const backupDir = path.resolve('backups');

try {
    console.log('🔄 [BACKUP] Iniciando rotina de segurança do banco de dados...');

    // 1. Garante que a pasta de backups existe (cria recursivamente se necessário)
    if (!fs.existsSync(backupDir)) {
        fs.mkdirSync(backupDir, { recursive: true });
        console.log('📁 Pasta de backups criada com sucesso.');
    }

    // 2. Verifica se o arquivo de banco de dados original existe
    if (!fs.existsSync(sourcePath)) {
        console.error(`❌ [ERRO] O arquivo de banco de dados '${dbName}' não foi encontrado na raiz.`);
        process.exit(1);
    }

    // 3. Gera um carimbo de data e hora seguro para arquivos (Ex: 2026-08-20_14-30-00)
    const now = new Date();
    const timestamp = now.toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const backupFileName = `huproject_${timestamp}.db`;
    const destinationPath = path.join(backupDir, backupFileName);

    // 4. Copia o arquivo instantaneamente
    fs.copyFileSync(sourcePath, destinationPath);

    console.log(`✅ [BACKUP] Sucesso absoluto! Cópia de segurança salva em:`);
    console.log(`   📂 ${destinationPath}`);

} catch (error) {
    console.error('❌ [ERRO CRÍTICO] Falha ao gerar o backup do banco de dados:', error.message);
    process.exit(1);
}