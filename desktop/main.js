// 서울, 잔류자 — 데스크톱(Steam) 껍데기. 게임 코드는 app/ (tools/build-demo.mjs가 만든 것)를 그대로 연다.
const {app,BrowserWindow,Menu,globalShortcut}=require('electron');
const path=require('path');
Menu.setApplicationMenu(null);
function win(){
  const w=new BrowserWindow({width:1280,height:720,minWidth:960,minHeight:540,backgroundColor:'#000000',autoHideMenuBar:true,
    title:'서울, 잔류자',webPreferences:{contextIsolation:true,sandbox:true,backgroundThrottling:false}});
  w.loadFile(path.join(__dirname,'app','index.html'));
  // 바깥 링크는 앱 안에서 열지 않는다
  w.webContents.setWindowOpenHandler(()=>({action:'deny'}));
  w.webContents.on('will-navigate',e=>e.preventDefault());
  w.webContents.on('before-input-event',(e,i)=>{if(i.type==='keyDown'&&(i.key==='F11'||(i.alt&&i.key==='Enter'))){w.setFullScreen(!w.isFullScreen());e.preventDefault()}});
}
app.whenReady().then(win);
app.on('window-all-closed',()=>app.quit());
