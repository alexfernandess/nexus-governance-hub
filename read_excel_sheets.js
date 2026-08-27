import xlsx from 'xlsx';

try {
  const workbook = xlsx.readFile('src/data/Gestores TI - SGTI.xlsx');
  console.log('Sheet Names:', workbook.SheetNames);
  
  for (const sheetName of workbook.SheetNames) {
    console.log(`\n--- Data from sheet: ${sheetName} ---`);
    const sheet = workbook.Sheets[sheetName];
    const data = xlsx.utils.sheet_to_json(sheet);
    console.log(`Total rows: ${data.length}`);
    if (data.length > 0) {
      console.log('First row example:', JSON.stringify(data[0], null, 2));
    }
  }
} catch (error) {
  console.error('Error reading excel:', error);
}
