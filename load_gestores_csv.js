import Database from 'better-sqlite3';

const db = new Database('huproject.db', { verbose: console.log });

const rawData = `1;Centro-Oeste;DF;Brasília;HUB-UnB;Hospital Universitário de Brasília;Rodrigo Magalhães Alves ;17/09/2021;rodrigo.alves@ebserh.gov.br;(61) 98143-4216;(61) 2028-5346;Fabio da Silva Abrantes;fabio.abrantes@ebserh.gov.br;"(61) 2028-5346";"(61) 98229-2989
(61) 98144-5841";17/10/2022;;;;
2;;GO;Goiânia;HC-UFG;Hospital das  Clínicas de Goiânia;Processo seletivo;;Aguardando nomeação;;;Alisson Bastos Dutra;alisson.dutra@ebserh.gov.br;(62)3269-8370;;17/10/2022;;;;
3;;MS;Dourados;HU-UFGD;Hospital Universitário Grande Dourados;Leandro Marcel Freitas e Santos;26/12/2016;leandro.santos@ebserh.gov.br;(67) 98212-1912/      99802-4956;(67) 3410-3009;Filipe Augusto Lins Martins ;filipe.martins@ebserh.gov.br;(67) 3410-3009;(67) 98409-2659;17/10/2022;;;;
4;;MS;Campo Grande;HUMAP-UFMS;Hospital Universitário Maria Aparecida Pedrossian;Geyson Pereira Santana;15/09/2021;geyson.santana@ebserh.gov.br;(85)98659-1555; (67) 3345-3069;Marcio Andrei de Oliveira Santos;Marcio.Andrei@ebserh.gov.br;(67) 3345-3007;(67) 98194-0900;17/10/2022;;;;
5;;MT;Cuiabá;HUJM-UFMT;Hospital Universitário Júlio Müller;Leonardo Luiz Braun;22/10/2014;leonardo.braun@ebserh.gov.br;(65) 99237-7887;(65) 3615-7284;Pedro Rosalvo dos Santos Camarço;pedro.camarco@ebserh.gov.br;(65) 99915-2632;(65) 99915-2632;17/10/2022;;;;
6;Norte;TO;Araguaína;HDT-UFT;Hospital de Doenças Tropicais;Weiner Soares De Lima;25/04/2022;weiner.lima@ebserh.gov.br;(63) 98444-7657;(63) 3413-8658;Josenilton Tocantins Silva;josenilton.silva@ebserh.gov.br;(91) 98167-8827;;;;;;
7;;AP;Macapá;HU-Unifap;Hospital Universitário da Universidade Federal do Amapá ;Elvis Azevedo de Araújo;13/04/2022;elvis.araujo@ebserh.gov.br;(96) 98801-2558;;Ainda não possui substituto;;;;17/10/2022;;;;
8;;AM;Manaus;HUGV-Ufam;Hospital Universitário Getúlio Vargas;Cicero Paes Leite;01/11/2018;Cicero.Leite@ebserh.gov.br;(92) 98117-9240;(92) 3305-4723;Valmor Jorge Dibo da SIlva;Jackson.Gomes@ebserh.gov.br;;;17/10/2022;;;;
9;;PA;Belém;CHU-UFPA;Complexo Hospitalar da UFC (HUJBB/HUBFS);Maiklemn Teixeira Menezes      ;30/03/2021;maiklemn.menezes@ebserh.gov.br;(91) 98043-7728;91 3201 6686;Carlos Cristiano Ferreira Cardoso;carlos.cristiano@ebserh.gov.br;91 3201 6686;(91) 9633 8811;17/10/2022;;;;
10;Sudeste;MG;Uberaba;HC-UFTM;Hospital de Clinicas do Triângulo Mineiro;Aguardando nomeação;;Aguardando nomeação;;;Viviane Rosa Dias dos Santos;viviane.santos@ebserh.gov.br;(34) 3318-5045;(34)9222-2788;17/10/2022;;;;
11;;ES;Vitória;HUCAM-UFES;Hospital Universitário Cassiano Antonio de Moraes;Milena Perpétua Guedes do Nascimento;10/06/2021;milena.nascimento@ebserh.gov.br;(61) 98244-1904;(27) 3335-7446;Thiago Dantas de Souza;dantas.souza@ebserh.gov.br;;(27) 3335-7521;17/10/2022;;;;
12;;SP;São Carlos;HU-UFSCar;Hospital Escola de São Carlos;Kleber José Maximiano Soares;01/12/2015;kleber.soares@ebserh.gov.br;(16) 9 8146-0884 / 99282-4916;(16) 3509-2469;Niarchos Antonio Prata Cione;niarchos.cione@ebserh.gov.br;(16) 3509-2400;;17/10/2022;;;;
13;;MG;Juíz de Fora;HU-UFJF;Hospital Universitário de Juiz de Fora;Eduardo de Moraes Furtado ;19/07/2021;eduardo.furtado@ebserh.gov.br;(32) 99117-6800;(32) 4009-5418/5386/5312; Daniel Rodrigues Pereira;;(32) 4009-5386;(32) 99914-0282;17/10/2022;;;;
14;;MG;Uberlândia;HCU-UFU;Hospital das Clínicas de Uberlândia;Marcos Alexandre Lemos Rodrigues;26/05/2020;marcos.alexandre@ebserh.gov.br;(34) 99134-4652;(34)3232-3457;Ricardo Dias Martins;Ricardo.Martins@ebserh.gov.br;;;17/10/2022;;;;
15;;RJ;Rio de Janeiro;HUGG-UNIRIO;Hospital Universitário Gaffrée e Guinle; Alexandre Dias Tavares ;01/10/2020;alexandre.tavares@ebserh.gov.br;21 99999-5058;(21) 2264-4231;Anderson Magildo de Almeida;;;;17/10/2022;;;;
16;;RJ;Rio de Janeiro;HUAP-UFF;Hospital Universitário Antonio Pedro;Fabrício da Silva Faria;04/01/2021;fabricio.faria@ebserh.gov.br;(21) 98112-0885;(21) 2629-9425;Aluízio Nunes da Silva Junior;aluizio.junior@ebserh.gov.br;(21) 97195-5558;(21) 2629-9474;17/10/2022;;;;
17;;MG;Belo Horizonte;HC-UFMG;Hospital de Clínicas de Minas Gerais;Aguinaldo De Matos Fonseca;02/01/2017;aguinaldo.Fonseca@ebserh.gov.br;(31) 98475-7326 / 97537-0192;(31) 3307-9215;Regia Rubia Oliveira Saraiva;Regia.Oliveira@ebserh.gov.br;(31)3307-9629;(38)-99982-2664;17/10/2022;;;;
18;Sul;PR;Curitiba;CHC-UFPR;Complexo do Hospital de Clínicas;Rafael Henrique Gusso Rosado;28/03/2022;rafael.rosado@ebserh.gov.br;(41) 9 9956-8090;(41) 3360-7961 ;João Fernando da Silveira;joao.fernando@ebserh.gov.br;;;17/10/2022;;;;
19;;RS;Rio Grande;HU- FURG;Hospital Universitário Dr. Miguel Riet Correa Júnior;Mateus Madruga Torres;02/09/2019;mateus.torres@ebserh.gov.br;(53) 98455-1651;(53) 3233-0218;Flavio Correa De Moraes;flavio.cmoraes@ebserh.gov.br;(53) 3233-0218;(53) 99908-6973;17/10/2022;;;;
20;;RS;Pelotas;HE-UFPel;Hospital Escola de Pelotas;Marcelo Diogo Colossi;05/06/2017;marcelo.colossi@ebserh.gov.br; (53) 9 8101-4260;(53) 3284-4977     (53)3284-5130;Jean Paul Mota Bersch;jean.bersch@ebserh.gov.br;;(53) 3284-4900;18/10/2022;;;;
21;;SC;Florianópolis;HU-UFSC;Hospital Universitário Polydoro Ernani de São Thiago;Eduardo Claumann Neis;18/01/2022;eduardo.neis@ebserh.gov.br;(48) 99982-1260;(48) 3721-8061;Amilton Fillipe Figueredo;amilton.figueredo@ebserh.gov.br;;;17/10/2022;;;;
22;;RS;Santa Maria;HUSM-UFSM;Hospital Universitário de Santa Maria;Emerson Alexandre Mortari;13/05/2014;emerson.mortari@ebserh.gov.br;(55)99979-6012/99102-1640;(55) 3213-1444;Robson Cezario;Robson.Cezario@ebserh.gov.br;;;17/10/2022;;;;
23;Nordeste;MA;São Luís;HU-UFMA;Hospital Universitário do Maranhão;Processo seletivo;;Aguardando nomeação;;;Jackson De Oliveira Vieira;jackson.vieira@ebserh.gov.br;;;17/10/2022;;;;
24;;PI;Teresina;HU-UFPI;Hospital Universitário do Piauí;Ferdinand De Paula Da Silva ;03/08/2018;ferdinand.silva@ebserh.gov.br;(86) 99999-9594 ;(86) 3228-5203;Mychel Keyson Freitas Rosa ;mychel.rosa@ebserh.gov.br;(86) 3228-5300;(86) 98811-2181;17/10/2022;;;;
25;;RN;Natal;MEJC-UFRN;Maternidade Escola Januário Cicco;João Paulo Bessa de Oliveira;05/03/2015;joao.bessa@ebserh.gov.br;(84) 99114-4266;(84) 3215-8725;Diego Henrique Pegado Benicio;Diego.Pegado@ebserh.gov.br;;;17/10/2022;;;;
26;;RN;Natal;HUOL-UFRN;Hospital Universitário Onofre Lopes;Eduardo Rodrigo da Silva Marques;12/03/2020;Eduardo.Marques@ebserh.gov.br;(84) 98808-3663;(84) 3342-5039/5083/5226;Eduardo Melo de Lacerda;eduardo.lacerda@ebserh.gov.br;;(84)98805-7180;17/10/2022;;;;
27;;RN;Natal;HUAB-UFRN;Hospital Universitário Ana Bezerra;Elson Vinicius Paulo Da Silva;01/07/2020;Elson.Silva@ebserh.gov.br;(84) 99926-3571;(84) 3291-2324 ramal 206;Mariane de Queiroz Aureliano;mariane.aureliano@ebserh.gov.br;;;17/10/2022;;;;
28;;SE;Lagarto;HUL-UFS;Hospital Universitário de Lagarto ;Thiers Garretti Ramos Sousa;20/07/2017;Thiers.Sousa@ebserh.gov.br;(79) 99630-2561 (79) 98134-2252;(79) 3632-2011 ;Andre Asebey Llanos;andre.llanos@ebserh.gov.br;;;17/10/2022;;;;
29;;SE;Aracaju;HU-UFS;Hospital Universitário de Sergipe;"Joao Amaury Lima Martins Junior
";21/02/2022;joao.amaury@ebserh.gov.br;(79) 99981-2000;(79) 2105-1799;João Amaury Lima Martins Junior;joao.amaury@ebserh.gov.br;(79) 2105-1799;(79) 99981-2000;17/10/2022;;;;
30;;CE;Fortaleza;CH-UFC;Complexo Hospitalar da UFC (HUWC/MEAC);Cleisson Silva dos Santos;27/04/2015;cleisson.santos@ebserh.gov.br;(85) 99184-7850;(85) 3366-8607;Stephan Quadros Nogueira ;stephan.nogueira@ebserh.gov.br;(85) 3366-8607;(85) 99612-1851 ;17/10/2022;;;;
31;;BA;Salvador;HUPES-UFBA;Hospital Universitário Prof. Edgard Santos;Alexandre Jesus de Souza;09/05/2022;alexandre.jesus@ebserh.gov.br;(71)98734-2228;(71) 3283-8394;Monaliza Braz Ayres Barbosa;Monaliza.Barbosa@ebserh.gov.br;;;17/10/2022;;;;
32;;BA;Salvador;MCO-UFBA;Maternidade Climério de Oliveira;Jarbas Raimundo Carahy Lopes Junior;11/11/2014;jarbas.junior@ebserh.gov.br;(71) 99917-7373;(71) 3283-9227/9228 ;Marcos Andrade Santos;Marcos.Andrade@ebserh.gov.br;;;17/10/2022;;;;
33;;PE;Recife;HC-UFPE;Hospital das  Clínicas de Pernambuco;"
Shirley da Silva Jacinto de Oliveira Cruz";01/12/2020;Shirley.cruz@ebserh.gov.br;(81) 99543-6760;(81) 2126-3644;Felipe de Azevedo Barbosa Fernandes;Felipe.Fernandes@ebserh.gov.br;;(81) 21263868;17/10/2022;;;;
34;;PE;Petrolina;HU-Univasf;Hospital de Ensino da Universidade Federal do Vale do São Francisco;Alan dos Santos Martins;30/09/2014;alan.martins@ebserh.gov.br;(87) 99173-8215;(87) 2101-6566/6509;Renato Di Paula Gomes Cruz;renato.cruz@ebserh.gov.br;(87)2101- 6566;(87) 98122 6160;17/10/2022;;;;
35;;PB;Campina Grande;HUAC-UFCG;Hospital Universitário Alcides Carneiro;Anderson Fonseca Da Costa;01/09/2017;anderson.fonseca@ebserh.gov.br;83)99676-7484;(83) 2101-5617;Ruan Pierre de Oliveira;ruan.oliveira@ebsserh.gov.br;(83) 2101-5617;(83)99655-5612;17/10/2022;;;;
36;;PB;Cajazeiras;HUJB-UFCG;Hospital Universitário Julio Bandeira;David Oliveira Lopes;01/03/2018;david.lopes@ebserh.gov.br;(83) 9 9635-8383;(83) 3532-4764;Geysa de Sousa Jerônimo;geysa.jeronimo@ebserh.gov.br;(83) 3532-4764;(83)9 8833-4020;17/10/2022;;;;
37;;PB;João Pessoa;HULW-UFPB;Hospital Universitário Lauro Wanderley;Samyr Santos Delfino;10/03/2021;Samyr.Delfino@ebserh.gov.br;(83)99902-1454 ;(83)3206-0670;Lamark dos Santos Ribeiro;lamark.ribeiro@ebserh.gov.br;;;17/10/2022;;;;
38;;AL;Maceió;HUPAA-UFAL;Hospital Universitário Prof. Alberto Antunes;Alexsandro Conceição dos Santos;07/12/2021;alexsandro.conceicao@ebserh.gov.br;(71)99611-2346;(82) 3202-3772/3703; Olival Santos da Silva Filho;Olival.Filho@ebserh.gov.br;(82) 3202-3772;(82) 99917-8936;17/10/2022;;;;`;

// Tratamento simples para o CSV
const lines = rawData.split('\n');

const stmt = db.prepare(`
  INSERT OR IGNORE INTO gestores_ti (
    regiao, uf, cidade, sigla, nome_unidade, superintendente,
    chefe_titular, email_titular, celular_titular, chefe_substituto, email_substituto
  ) VALUES (
    @regiao, @uf, @cidade, @sigla, @nome_unidade, '',
    @chefe_titular, @email_titular, @celular_titular, @chefe_substituto, @email_substituto
  )
`);

const cleanStr = (s) => {
    if (!s) return '';
    return s.replace(/^"|"$/g, '').trim().replace(/\\n/g, ' ');
}

const insertMany = db.transaction((linesArray) => {
  let insertedCount = 0;
  
  for (const line of linesArray) {
    if (!line.trim() || line.startsWith(';') || line.split(';').length < 5) continue;
    
    // Como algumas linhas podem ter quebras de linha dentro das aspas (ex: telefone), 
    // faremos um split simples, assumindo que as aspas foram removidas.
    // Mas note que a quebra de linha já dividiu a string na variavel lines.
    // Para simplificar, vou tratar o split basico por ;
    
    const parts = line.split(';');
    if (parts.length < 12) continue;
    
    // Região;UF;Cidade;HU;   Nome;Chefia SETISD;Data da nomeação;E-mail;Celular;Fixo;Chefe Substituto;E-mail;Celular;Fixo;Data atualização;;;;
    // idx: 1=Região, 2=UF, 3=Cidade, 4=HU, 5=Nome, 6=Chefia SETISD, 7=Data, 8=E-mail, 9=Celular, 10=Fixo, 11=Substituto, 12=E-mail Sub
    
    const regiao = cleanStr(parts[1]);
    const uf = cleanStr(parts[2]);
    const cidade = cleanStr(parts[3]);
    const sigla = cleanStr(parts[4]);
    const nome_unidade = cleanStr(parts[5]);
    const chefe_titular = cleanStr(parts[6]);
    const email_titular = cleanStr(parts[8]);
    const celular_titular = cleanStr(parts[9]);
    
    const chefe_substituto = cleanStr(parts[11]);
    const email_substituto = cleanStr(parts[12]);
    
    // Validar sigla vazia
    if (!sigla) continue;

    const result = stmt.run({
        regiao,
        uf,
        cidade,
        sigla,
        nome_unidade,
        chefe_titular,
        email_titular,
        celular_titular,
        chefe_substituto,
        email_substituto
    });
    if (result.changes > 0) {
        insertedCount++;
    }
  }
  return insertedCount;
});

// Arrumar quebras de linha em aspas antes de processar:
let fixedData = rawData.replace(/"([^"]*)"/g, (match, p1) => {
    return p1.replace(/\\n/g, ' '); // remove as quebras de linha de dentro
});
const fixedLines = fixedData.split('\n');

const totalInserted = insertMany(fixedLines);
console.log(`✅ Carga adicional finalizada: ${totalInserted} novos registros inseridos.`);

db.close();
