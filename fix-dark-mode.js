const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'src', 'components');
const appJsx = path.join(__dirname, 'src', 'App.jsx');

function processFile(filePath) {
    if (!fs.existsSync(filePath)) return;
    let content = fs.readFileSync(filePath, 'utf8');

    if (filePath.endsWith('KanbanCard.jsx')) {
        // Cards should be slightly lighter than body to stand out, but still dark.
        content = content.replace(/dark:bg-\[#1E1E1E\]/g, 'dark:bg-[#242424]');
        content = content.replace(/dark:bg-\[#3D3D3D\]\/30/g, 'dark:bg-[#1A1A1A]');
        content = content.replace(/dark:border-\[#3D3D3D\]\/50/g, 'dark:border-[#333333]');
        content = content.replace(/dark:bg-\[#2A2A2A\]/g, 'dark:bg-[#1E1E1E]'); 
        content = content.replace(/dark:border-\[#2A2A2A\]/g, 'dark:border-[#444444]');
        // ensure text colors are legible
        content = content.replace(/dark:text-slate-500/g, 'dark:text-slate-400');
    }

    if (filePath.endsWith('KanbanColumn.jsx')) {
        // Columns should be very subtle to let cards stand out
        content = content.replace(/dark:bg-\[#1E1E1E\]\/40/g, 'dark:bg-[#181818]');
        content = content.replace(/dark:bg-\[#1E1E1E\]/g, 'dark:bg-[#181818]');
        content = content.replace(/dark:border-\[#3D3D3D\]\/50/g, 'dark:border-[#2A2A2A]');
    }
    
    if (filePath.endsWith('Sidebar.jsx')) {
        content = content.replace(/dark:bg-\[#1E1E1E\]\/85/g, 'dark:bg-[#181818]');
        content = content.replace(/dark:bg-\[#2A2A2A\]/g, 'dark:bg-[#333333]'); // active item needs to be clearly gray but distinct
        // active text:
        content = content.replace(/dark:text-slate-400/g, 'dark:text-slate-300');
    }

    if (filePath.endsWith('Header.jsx')) {
        content = content.replace(/dark:bg-\[#1E1E1E\]\/95/g, 'dark:bg-[#181818]');
        content = content.replace(/dark:bg-\[#2A2A2A\]/g, 'dark:bg-[#262626]'); // search bar & novo btn
        content = content.replace(/dark:bg-\[#3D3D3D\]/g, 'dark:bg-[#333333]'); // Dropdown / hover
        content = content.replace(/dark:hover:bg-\[#3D3D3D\]\/50/g, 'dark:hover:bg-[#333333]');
    }

    fs.writeFileSync(filePath, content);
}

const files = fs.readdirSync(dir).filter(f => f.endsWith('.jsx')).map(f => path.join(dir, f));
files.push(appJsx);

files.forEach(processFile);
console.log('Fixed dark mode hierarchy');
