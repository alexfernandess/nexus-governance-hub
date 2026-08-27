import Database from 'better-sqlite3';

const db = new Database('huproject.db', { verbose: console.log });

const dadosConsolidados = [
  { "regiao": "Centro-Oeste", "uf": "DF", "cidade": "Brasília", "sigla": "HUB-UnB", "nome_unidade": "Hospital Universitário de Brasília", "superintendente": "Elza Ferreira Noronha", "chefe_titular": "Rodrigo Magalhães Alves ", "email_titular": "rodrigo.alves@ebserh.gov.br", "celular_titular": "(61) 98143-4216", "chefe_substituto": "Fabio da Silva Abrantes", "email_substituto": "fabio.abrantes@ebserh.gov.br" },
  { "regiao": "Centro-Oeste", "uf": "GO", "cidade": "Goiânia", "sigla": "HC-UFG", "nome_unidade": "Hospital das Clínicas de Goiânia", "superintendente": "José Garcia Neto", "chefe_titular": "Processo seletivo", "email_titular": "Aguardando nomeação", "chefe_substituto": "Alisson Bastos Dutra", "email_substituto": "alisson.dutra@ebserh.gov.br" },
  { "regiao": "Centro-Oeste", "uf": "MS", "cidade": "Dourados", "sigla": "HU-UFGD", "nome_unidade": "Hospital Universitário Grande Dourados", "superintendente": "Hermeto Macario Amin Paschoalick", "chefe_titular": "Leandro Marcel Freitas e Santos", "email_titular": "leandro.santos@ebserh.gov.br", "chefe_substituto": "Filipe Augusto Lins Martins ", "email_substituto": "filipe.martins@ebserh.gov.br" },
  { "regiao": "Centro-Oeste", "uf": "MS", "cidade": "Campo Grande", "sigla": "HUMAP-UFMS", "nome_unidade": "Hospital Universitário Maria Aparecida Pedrossian", "superintendente": "Claudio Cesar Da Silva", "chefe_titular": "Geyson Pereira Santana", "email_titular": "geyson.santana@ebserh.gov.br", "chefe_substituto": "Marcio Andrei de Oliveira Santos", "email_substituto": "Marcio.Andrei@ebserh.gov.br" },
  { "regiao": "Centro-Oeste", "uf": "MT", "cidade": "Cuiabá", "sigla": "HUJM-UFMT", "nome_unidade": "Hospital Universitário Júlio Müller", "superintendente": "Maria De Fatima De Carvalho Ferreira", "chefe_titular": "Leonardo Luiz Braun", "email_titular": "leonardo.braun@ebserh.gov.br", "chefe_substituto": "Pedro Rosalvo dos Santos Camarço", "email_substituto": "pedro.camarco@ebserh.gov.br" },
  { "regiao": "Norte", "uf": "TO", "cidade": "Araguaína", "sigla": "HDT-UFT", "nome_unidade": "Hospital de Doenças Tropicais", "superintendente": "Antonio Oliveira Dos Santos Junior", "chefe_titular": "Weiner Soares De Lima", "email_titular": "weiner.lima@ebserh.gov.br", "chefe_substituto": "Josenilton Tocantins Silva", "email_substituto": "josenilton.silva@ebserh.gov.br" },
  { "regiao": "Norte", "uf": "AP", "cidade": "Macapá", "sigla": "HU-Unifap", "nome_unidade": "Hospital Universitário da UNIFAP", "superintendente": "Aljerry Dias Do Rego", "chefe_titular": "Elvis Azevedo de Araújo", "email_titular": "elvis.araujo@ebserh.gov.br", "chefe_substituto": "Ainda não possui substituto", "email_substituto": "" },
  { "regiao": "Norte", "uf": "AM", "cidade": "Manaus", "sigla": "HUGV-Ufam", "nome_unidade": "Hospital Universitário Getúlio Vargas", "superintendente": "Juscimar Carneiro Nunes", "chefe_titular": "Cicero Paes Leite", "email_titular": "Cicero.Leite@ebserh.gov.br", "chefe_substituto": "Valmor Jorge Dibo da SIlva", "email_substituto": "Jackson.Gomes@ebserh.gov.br" },
  { "regiao": "Norte", "uf": "PA", "cidade": "Belém", "sigla": "CHU-UFPA", "nome_unidade": "Complexo Hospitalar da UFC (HUJBB/HUBFS)", "superintendente": "Regina Fatima Feio Barroso", "chefe_titular": "Maiklemn Teixeira Menezes", "email_titular": "maiklemn.menezes@ebserh.gov.br", "chefe_substituto": "Carlos Cristiano Ferreira Cardoso", "email_substituto": "carlos.cristiano@ebserh.gov.br" },
  { "regiao": "Sudeste", "uf": "MG", "cidade": "Uberaba", "sigla": "HC-UFTM", "nome_unidade": "Hospital de Clinicas do Triângulo Mineiro", "superintendente": "Marco Fabio Prata Lima", "chefe_titular": "Aguardando nomeação", "email_titular": "", "chefe_substituto": "Viviane Rosa Dias dos Santos", "email_substituto": "viviane.santos@ebserh.gov.br" },
  { "regiao": "Sudeste", "uf": "ES", "cidade": "Vitória", "sigla": "HUCAM-UFES", "nome_unidade": "Hospital Universitário Cassiano Antonio de Moraes", "superintendente": "Rita Elizabeth Checon De Freitas Silva", "chefe_titular": "Milena Perpétua Guedes do Nascimento", "email_titular": "milena.nascimento@ebserh.gov.br", "chefe_substituto": "Thiago Dantas de Souza", "email_substituto": "dantas.souza@ebserh.gov.br" },
  { "regiao": "Sudeste", "uf": "SP", "cidade": "São Carlos", "sigla": "HU-UFSCar", "nome_unidade": "Hospital Escola de São Carlos", "superintendente": "Fabio Fernandes Neves", "chefe_titular": "Kleber José Maximiano Soares", "email_titular": "kleber.soares@ebserh.gov.br", "chefe_substituto": "Niarchos Antonio Prata Cione", "email_substituto": "niarchos.cione@ebserh.gov.br" },
  { "regiao": "Sudeste", "uf": "MG", "cidade": "Juíz de Fora", "sigla": "HU-UFJF", "nome_unidade": "Hospital Universitário de Juiz de Fora", "superintendente": "Dimas Augusto Carvalho De Araujo", "chefe_titular": "Eduardo de Moraes Furtado ", "email_titular": "eduardo.furtado@ebserh.gov.br", "chefe_substituto": " Daniel Rodrigues Pereira", "email_substituto": "" },
  { "regiao": "Sudeste", "uf": "MG", "cidade": "Uberlândia", "sigla": "HCU-UFU", "nome_unidade": "Hospital das Clínicas de Uberlândia", "superintendente": "Luciano Martins Da Silva", "chefe_titular": "Marcos Alexandre Lemos Rodrigues", "email_titular": "marcos.alexandre@ebserh.gov.br", "chefe_substituto": "Ricardo Dias Martins", "email_substituto": "Ricardo.Martins@ebserh.gov.br" },
  { "regiao": "Sudeste", "uf": "RJ", "cidade": "Rio de Janeiro", "sigla": "HUGG-UNIRIO", "nome_unidade": "Hospital Universitário Gaffrée e Guinle", "superintendente": "Joao Marcelo Ramalho Alves", "chefe_titular": " Alexandre Dias Tavares ", "email_titular": "alexandre.tavares@ebserh.gov.br", "chefe_substituto": "Anderson Magildo de Almeida", "email_substituto": "" },
  { "regiao": "Sudeste", "uf": "RJ", "cidade": "Rio de Janeiro", "sigla": "HUAP-UFF", "nome_unidade": "Hospital Universitário Antonio Pedro", "superintendente": "Tarcisio Rivello De Azevedo", "chefe_titular": "Fabrício da Silva Faria", "email_titular": "fabricio.faria@ebserh.gov.br", "chefe_substituto": "Aluízio Nunes da Silva Junior", "email_substituto": "aluizio.junior@ebserh.gov.br" },
  { "regiao": "Sudeste", "uf": "MG", "cidade": "Belo Horizonte", "sigla": "HC-UFMG", "nome_unidade": "Hospital de Clínicas de Minas Gerais", "superintendente": "Alexandre Rodrigues Ferreira", "chefe_titular": "Aguinaldo De Matos Fonseca", "email_titular": "aguinaldo.Fonseca@ebserh.gov.br", "chefe_substituto": "Regia Rubia Oliveira Saraiva", "email_substituto": "Regia.Oliveira@ebserh.gov.br" },
  { "regiao": "Sul", "uf": "PR", "cidade": "Curitiba", "sigla": "CHC-UFPR", "nome_unidade": "Complexo do Hospital de Clínicas", "superintendente": "Claudete Reggiani", "chefe_titular": "Rafael Henrique Gusso Rosado", "email_titular": "rafael.rosado@ebserh.gov.br", "chefe_substituto": "João Fernando da Silveira", "email_substituto": "joao.fernando@ebserh.gov.br" },
  { "regiao": "Sul", "uf": "RS", "cidade": "Rio Grande", "sigla": "HU- FURG", "nome_unidade": "Hospital Universitário Dr. Miguel Riet Correa Júnior", "superintendente": "Sandra Crippa Brandao", "chefe_titular": "Mateus Madruga Torres", "email_titular": "mateus.torres@ebserh.gov.br", "chefe_substituto": "Flavio Correa De Moraes", "email_substituto": "flavio.cmoraes@ebserh.gov.br" },
  { "regiao": "Sul", "uf": "RS", "cidade": "Pelotas", "sigla": "HE-UFPel", "nome_unidade": "Hospital Escola de Pelotas", "superintendente": "Carolina Ziebell", "chefe_titular": "Marcelo Diogo Colossi", "email_titular": "marcelo.colossi@ebserh.gov.br", "chefe_substituto": "Jean Paul Mota Bersch", "email_substituto": "jean.bersch@ebserh.gov.br" },
  { "regiao": "Sul", "uf": "SC", "cidade": "Florianópolis", "sigla": "HU-UFSC", "nome_unidade": "Hospital Universitário Polydoro Ernani de São Thiago", "superintendente": "Ivete Ioshiko Masukawa", "chefe_titular": "Eduardo Claumann Neis", "email_titular": "eduardo.neis@ebserh.gov.br", "chefe_substituto": "Amilton Fillipe Figueredo", "email_substituto": "amilton.figueredo@ebserh.gov.br" },
  { "regiao": "Sul", "uf": "RS", "cidade": "Santa Maria", "sigla": "HUSM-UFSM", "nome_unidade": "Hospital Universitário de Santa Maria", "superintendente": "Humberto Moreira Palma", "chefe_titular": "Emerson Alexandre Mortari", "email_titular": "emerson.mortari@ebserh.gov.br", "chefe_substituto": "Robson Cezario", "email_substituto": "Robson.Cezario@ebserh.gov.br" },
  { "regiao": "Nordeste", "uf": "MA", "cidade": "São Luís", "sigla": "HU-UFMA", "nome_unidade": "Hospital Universitário do Maranhão", "superintendente": "Joyce Santos Lages", "chefe_titular": "Processo seletivo", "email_titular": "", "chefe_substituto": "Jackson De Oliveira Vieira", "email_substituto": "jackson.vieira@ebserh.gov.br" },
  { "regiao": "Nordeste", "uf": "PI", "cidade": "Teresina", "sigla": "HU-UFPI", "nome_unidade": "Hospital Universitário do Piauí", "superintendente": "Paulo Marcio Sousa Nunes", "chefe_titular": "Ferdinand De Paula Da Silva ", "email_titular": "ferdinand.silva@ebserh.gov.br", "chefe_substituto": "Mychel Keyson Freitas Rosa ", "email_substituto": "mychel.rosa@ebserh.gov.br" },
  { "regiao": "Nordeste", "uf": "RN", "cidade": "Natal", "sigla": "MEJC-UFRN", "nome_unidade": "Maternidade Escola Januário Cicco", "superintendente": "Luiz Murillo Lopes De Britto", "chefe_titular": "João Paulo Bessa de Oliveira", "email_titular": "joao.bessa@ebserh.gov.br", "chefe_substituto": "Diego Henrique Pegado Benicio", "email_substituto": "Diego.Pegado@ebserh.gov.br" },
  { "regiao": "Nordeste", "uf": "RN", "cidade": "Natal", "sigla": "HUOL-UFRN", "nome_unidade": "Hospital Universitário Onofre Lopes", "superintendente": "Stenio Gomes Da Silveira", "chefe_titular": "Eduardo Rodrigo da Silva Marques", "email_titular": "Eduardo.Marques@ebserh.gov.br", "chefe_substituto": "Eduardo Melo de Lacerda", "email_substituto": "eduardo.lacerda@ebserh.gov.br" },
  { "regiao": "Nordeste", "uf": "RN", "cidade": "Natal", "sigla": "HUAB-UFRN", "nome_unidade": "Hospital Universitário Ana Bezerra", "superintendente": "Maria Claudia Medeiros Dantas De Rubim Costa", "chefe_titular": "Elson Vinicius Paulo Da Silva", "email_titular": "Elson.Silva@ebserh.gov.br", "chefe_substituto": "Mariane de Queiroz Aureliano", "email_substituto": "mariane.aureliano@ebserh.gov.br" },
  { "regiao": "Nordeste", "uf": "SE", "cidade": "Lagarto", "sigla": "HUL-UFS", "nome_unidade": "Hospital Universitário de Lagarto ", "superintendente": "Manoel Luiz De Cerqueira Neto", "chefe_titular": "Thiers Garretti Ramos Sousa", "email_titular": "Thiers.Sousa@ebserh.gov.br", "chefe_substituto": "Andre Asebey Llanos", "email_substituto": "andre.llanos@ebserh.gov.br" },
  { "regiao": "Nordeste", "uf": "SE", "cidade": "Aracaju", "sigla": "HU-UFS", "nome_unidade": "Hospital Universitário de Sergipe", "superintendente": "Dalmo Correia Filho", "chefe_titular": "Joao Amaury Lima Martins Junior", "email_titular": "joao.amaury@ebserh.gov.br", "chefe_substituto": "João Amaury Lima Martins Junior", "email_substituto": "joao.amaury@ebserh.gov.br" },
  { "regiao": "Nordeste", "uf": "CE", "cidade": "Fortaleza", "sigla": "CH-UFC", "nome_unidade": "Complexo Hospitalar da UFC (HUWC/MEAC)", "superintendente": "Carlos Augusto Alencar Junior", "chefe_titular": "Cleisson Silva dos Santos", "email_titular": "cleisson.santos@ebserh.gov.br", "chefe_substituto": "Stephan Quadros Nogueira ", "email_substituto": "stephan.nogueira@ebserh.gov.br" },
  { "regiao": "Nordeste", "uf": "BA", "cidade": "Salvador", "sigla": "HUPES-UFBA", "nome_unidade": "Hospital Universitário Prof. Edgard Santos", "superintendente": "Jose Valber Lima Meneses", "chefe_titular": "Alexandre Jesus de Souza", "email_titular": "alexandre.jesus@ebserh.gov.br", "chefe_substituto": "Monaliza Braz Ayres Barbosa", "email_substituto": "Monaliza.Barbosa@ebserh.gov.br" },
  { "regiao": "Nordeste", "uf": "BA", "cidade": "Salvador", "sigla": "MCO-UFBA", "nome_unidade": "Maternidade Climério de Oliveira", "superintendente": "Sinaide Santos Cerqueira Coelho", "chefe_titular": "Jarbas Raimundo Carahy Lopes Junior", "email_titular": "jarbas.junior@ebserh.gov.br", "chefe_substituto": "Marcos Andrade Santos", "email_substituto": "Marcos.Andrade@ebserh.gov.br" },
  { "regiao": "Nordeste", "uf": "PE", "cidade": "Recife", "sigla": "HC-UFPE", "nome_unidade": "Hospital das Clínicas de Pernambuco", "superintendente": "Filipe Carrilho De Aguiar", "chefe_titular": "Shirley da Silva Jacinto de Oliveira Cruz", "email_titular": "Shirley.cruz@ebserh.gov.br", "chefe_substituto": "Felipe de Azevedo Barbosa Fernandes", "email_substituto": "Felipe.Fernandes@ebserh.gov.br" },
  { "regiao": "Nordeste", "uf": "PE", "cidade": "Petrolina", "sigla": "HU-Univasf", "nome_unidade": "Hospital de Ensino da UNIVASF", "superintendente": "Itamar Santos", "chefe_titular": "Alan dos Santos Martins", "email_titular": "alan.martins@ebserh.gov.br", "chefe_substituto": "Renato Di Paula Gomes Cruz", "email_substituto": "renato.cruz@ebserh.gov.br" },
  { "regiao": "Nordeste", "uf": "PB", "cidade": "Campina Grande", "sigla": "HUAC-UFCG", "nome_unidade": "Hospital Universitário Alcides Carneiro", "superintendente": "Paula Christianne Gomes Gouveia Souto Maia", "chefe_titular": "Anderson Fonseca Da Costa", "email_titular": "anderson.fonseca@ebserh.gov.br", "chefe_substituto": "Ruan Pierre de Oliveira", "email_substituto": "ruan.oliveira@ebsserh.gov.br" },
  { "regiao": "Nordeste", "uf": "PB", "cidade": "Cajazeiras", "sigla": "HUJB-UFCG", "nome_unidade": "Hospital Universitário Julio Bandeira", "superintendente": "Ana Paula Oliveira Da Silva", "chefe_titular": "David Oliveira Lopes", "email_titular": "david.lopes@ebserh.gov.br", "chefe_substituto": "Geysa de Sousa Jerônimo", "email_substituto": "geysa.jeronimo@ebserh.gov.br" },
  { "regiao": "Nordeste", "uf": "PB", "cidade": "João Pessoa", "sigla": "HULW-UFPB", "nome_unidade": "Hospital Universitário Lauro Wanderley", "superintendente": "Marcelo Paulo Tissiani", "chefe_titular": "Samyr Santos Delfino", "email_titular": "Samyr.Delfino@ebserh.gov.br", "chefe_substituto": "Lamark dos Santos Ribeiro", "email_substituto": "lamark.ribeiro@ebserh.gov.br" },
  { "regiao": "Nordeste", "uf": "AL", "cidade": "Maceió", "sigla": "HUPAA-UFAL", "nome_unidade": "Hospital Universitário Prof. Alberto Antunes", "superintendente": "Celio Fernando De Sousa Rodrigues", "chefe_titular": "Alexsandro Conceição dos Santos", "email_titular": "alexsandro.conceicao@ebserh.gov.br", "chefe_substituto": "Olival Santos da Silva Filho", "email_substituto": "Olival.Filho@ebserh.gov.br" }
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

const totalInserted = insertMany(dadosConsolidados);
console.log(`✅ Carga finalizada: ${totalInserted} novos registros inseridos. (Ignorados existentes via INSERT OR IGNORE)`);

db.close();
