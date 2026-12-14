"""Builds Dockside Tycoon from game/src into one HTML file.

  python3 game/build.py           -> game/dockside.html (play in any browser) and www/index.html (the Android app)
  python3 game/build.py --test    -> game/test.html with a window.__D debug hook for testing
"""
import base64, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SRC = os.path.join(HERE, 'src')
PARTS = ['core.js', 'sim.js', 'draw.js', 'models.js', 'mystery.js', 'easter.js', 'expand.js', 'fun.js', 'ui.js', 'main.js']  # order matters: later files use earlier ones

js = '(()=>{\n' + '\n'.join(open(os.path.join(SRC, f), encoding='utf8').read() for f in PARTS)
test = '--test' in sys.argv
if test:
    js += ('\nwindow.__D={get S(){return S},set S(v){S=v},get ships(){return ships},get cranes(){return cranes},get tractors(){return tractors},'
           'get trucks(){return trucks},get trains(){return trains},get slots(){return slots},CAM,rates,incomeRate,step,buildWorld,applyUp,UPGM,UPG,TIERS,'
           'yardCount,tutDone,openUp,openShop,openPort,openCtr,openSet,closeModal,lv,upCost,spawnTrain,offlineGain,get EV(){return EV},set EV(v){EV=v},'
           'get cruise(){return cruise},set cruise(v){cruise=v},clampCam,resize,start,openInspect,mysteryAt,openCol,acceptReq,get jet(){return jet},set jet(v){jet=v},skyCode,findSecret,doExpand,pendingAnchors,overdrive,showChoice,get drift(){return drift},set drift(v){drift=v},burst,get fireworks(){return fireworks},set fireworks(v){fireworks=v},get whale(){return whale},set whale(v){whale=v},set choiceT(v){choiceT=v},get gulls(){return gulls},get reqShip(){return reqShip}};\n')
js += '\n})();'
font = lambda f: 'data:font/woff2;base64,' + base64.b64encode(open(os.path.join(HERE, 'fonts', f), 'rb').read()).decode()
html = open(os.path.join(SRC, 'shell.html'), encoding='utf8').read()
html = html.replace('__LILITA__', font('lilita.woff2')).replace('__OVERPASS__', font('overpass.woff2')).replace('__JS__', js)
out = os.path.join(HERE, 'test.html' if test else 'dockside.html')
open(out, 'w', encoding='utf8').write(html)
print(out, len(html) // 1024, 'KB')
if not test:
    app = html.replace('<script>\n(()=>{', '<script src="dockside-native.js"></script>\n<script>\n(()=>{', 1)
    assert 'dockside-native.js' in app
    open(os.path.join(ROOT, 'www', 'index.html'), 'w', encoding='utf8').write(app)
    print('www/index.html written (Android app)')
