import Database from 'better-sqlite3';

const db = new Database('huproject.db', { verbose: console.log });

// Criação da tabela de Gestores de TI
db.exec(`
  CREATE TABLE IF NOT EXISTS gestores_ti (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    regiao TEXT,
    uf TEXT,
    cidade TEXT,
    sigla TEXT UNIQUE NOT NULL,
    nome_unidade TEXT,
    superintendente TEXT,
    chefe_titular TEXT,
    email_titular TEXT,
    celular_titular TEXT,
    chefe_substituto TEXT,
    email_substituto TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

console.log("✅ Tabela 'gestores_ti' verificada/criada.");

const dadosCarga = [
  {
    "regiao": "Sudeste",
    "uf": "SP",
    "cidade": "São Carlos",
    "sigla": "HU-UFSCar",
    "nome_unidade": "Hospital Universitário da UFSCar",
    "superintendente": "Angela Leal",
    "chefe_titular": "Felipe Siqueira",
    "email_titular": "felipe.siqueira@ebserh.gov.br",
    "celular_titular": "(16) 99123-4567",
    "chefe_substituto": "Aguardando Informação",
    "email_substituto": ""
  },
  {
    "regiao": "Nordeste",
    "uf": "MA",
    "cidade": "São Luís",
    "sigla": "HU-UFMA",
    "nome_unidade": "Hospital Universitário da UFMA",
    "superintendente": "Joyce Santos Lages",
    "chefe_titular": "Aguardando Informação",
    "email_titular": "",
    "chefe_substituto": "Luciano de Moraes",
    "email_substituto": "luciano.moraes@ebserh.gov.br"
  },
  {
    "regiao": "Centro-Oeste",
    "uf": "DF",
    "cidade": "Brasília",
    "sigla": "HUB-UnB",
    "nome_unidade": "Hospital Universitário de Brasília",
    "superintendente": "Elza Ferreira Noronha",
    "chefe_titular": "Rodrigo Magalhães Alves",
    "email_titular": "rodrigo.alves@ebserh.gov.br",
    "celular_titular": "(61) 98143-4216",
    "chefe_substituto": "Fabio da Silva Abrantes",
    "email_substituto": "fabio.abrantes@ebserh.gov.br"
  },
  {
    "regiao": "Sul",
    "uf": "PR",
    "cidade": "Curitiba",
    "sigla": "CHC-UFPR",
    "nome_unidade": "Complexo do Hospital de Clínicas da UFPR",
    "superintendente": "Claudete Reggiani",
    "chefe_titular": "Rafael Henrique Gusso Rosado",
    "email_titular": "rafael.rosado@ebserh.gov.br",
    "celular_titular": "(41) 9 9956-8090",
    "chefe_substituto": "Aguardando Informação",
    "email_substituto": ""
  },
  {
    "regiao": "Nordeste",
    "uf": "PE",
    "cidade": "Recife",
    "sigla": "HC-UFPE",
    "nome_unidade": "Hospital das Clínicas de Pernambuco",
    "superintendente": "Filipe Carrilho Aguiar",
    "chefe_titular": "Shirley Jacinto de Oliveira Cruz",
    "email_titular": "shirley.cruz@ebserh.gov.br",
    "celular_titular": "(81) 99543-6760",
    "chefe_substituto": "Felipe de Azevedo Barbosa Fernandes",
    "email_substituto": "felipe.fernandes@ebserh.gov.br"
  },
  {
    "regiao": "Sudeste",
    "uf": "MG",
    "cidade": "Uberlândia",
    "sigla": "HC-UFU",
    "nome_unidade": "Hospital de Clínicas de Uberlândia",
    "superintendente": "Nilton Carlos Do Carmo",
    "chefe_titular": "Ismael Antonio De Oliveira",
    "email_titular": "ismael.oliveira@ebserh.gov.br",
    "celular_titular": "(34) 9 9243-7744",
    "chefe_substituto": "Aguardando Informação",
    "email_substituto": ""
  }
];

const stmt = db.prepare(`
  INSERT OR IGNORE INTO gestores_ti (
    regiao, uf, cidade, sigla, nome_unidade, superintendente,
    chefe_titular, email_titular, celular_titular, chefe_substituto, email_substituto
  ) VALUES (
    @regiao, @uf, @cidade, @sigla, @nome_unidade, @superintendente,
    @chefe_titular, @email_titular, @celular_titular, @chefe_substituto, @email_substituto
  )
`);

const insertMany = db.transaction((gestores) => {
  let insertedCount = 0;
  for (const g of gestores) {
    const result = stmt.run({
        regiao: g.regiao || '',
        uf: g.uf || '',
        cidade: g.cidade || '',
        sigla: g.sigla || '',
        nome_unidade: g.nome_unidade || '',
        superintendente: g.superintendente || '',
        chefe_titular: g.chefe_titular || '',
        email_titular: g.email_titular || '',
        celular_titular: g.celular_titular || '',
        chefe_substituto: g.chefe_substituto || '',
        email_substituto: g.email_substituto || ''
    });
    if (result.changes > 0) {
        insertedCount++;
    }
  }
  return insertedCount;
});

const totalInserted = insertMany(dadosCarga);
console.log(`✅ Carga finalizada: ${totalInserted} novos registros inseridos. (Ignorados existentes via INSERT OR IGNORE)`);

db.close();
