const {app,BrowserWindow,ipcMain,dialog}=require('electron');
require('./bulk-main');
const fs=require('fs/promises'),path=require('path');
const {download}=require('./download');
ipcMain.handle('page',async(_,url)=>(await download(url)).toString());
ipcMain.handle('ghost',async(_,url)=>Array.from(await download(url,{ghost:true})));
ipcMain.handle('export',async(_,payload)=>{const {filePaths,canceled}=await dialog.showOpenDialog({title:'Choose export folder',properties:['openDirectory','createDirectory']});if(canceled)return null;const dir=await fs.mkdtemp(path.join(filePaths[0],'mkw-top10-'));for(const [i,e] of payload.entries.entries()){if(e.bytes)await fs.writeFile(path.join(dir,String(i+1).padStart(2,'0')+'.rkg'),Buffer.from(e.bytes));}await fs.writeFile(path.join(dir,'top10.txt'),payload.code);await fs.writeFile(path.join(dir,'leaderboard.json'),JSON.stringify(payload,null,2));return dir});
app.whenReady().then(()=>{const w=new BrowserWindow({width:1100,height:820,webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,nodeIntegration:false}});w.loadFile('index.html');w.webContents.setWindowOpenHandler(()=>({action:'deny'}));});app.on('window-all-closed',()=>app.quit());
