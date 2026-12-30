"""Genera la versión independiente en la raíz del repositorio a partir de index.html"""
import re,pathlib,shutil
O=pathlib.Path('..');s=open('index.html').read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
s=re.sub(r'<meta name="claude:search".*?>\n','',s)
r('content="width=device-width,initial-scale=1"','content="width=device-width,initial-scale=1,viewport-fit=cover"')
s=re.sub(r'<link rel="stylesheet" href="https://fonts[^>]*>','''<link rel="stylesheet" href="fonts.css">
<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-180.png"><link rel="icon" href="icon-192.png">
<meta name="theme-color" content="#16357c"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Mis cuentas">''',s)
r('</style>','''body::before{content:"";flex:none;height:env(safe-area-inset-top,0px);background:#16357c}
nav{padding-bottom:max(8px,env(safe-area-inset-bottom,0px))}
#f{padding-bottom:max(20px,env(safe-area-inset-bottom,0px))}
</style>''')
r('<button id="csv" class="sec" hidden>Descargar todo en CSV</button>','''<button id="csv" class="sec" hidden>Guardar copia (CSV)</button><button id="imp" class="sec">Recuperar copia (CSV)</button><input id="file" type="file" accept=".csv,text/csv" hidden>
 <p class="none" style="margin:0">Tus datos están solo en este móvil. Guarda una copia de vez en cuando.</p>''')
r('<script>\n{\nconst $=','<script src="local.js"></script>\n<script>\n{\nconst $=')
r("hot?.ready?hot.ready(start)","""$('imp').onclick=()=>$('file').click();
$('file').onchange=async()=>{const f=$('file').files[0];$('file').value='';if(!f)return;try{const x=importCSV(await f.text());toast(`${x.n} movimientos añadidos`+(x.skip?`, ${x.skip} ya estaban`:''))}catch(e){toast(e.message==='formato'?'Ese archivo no es una copia de Mis cuentas.':'No se ha podido recuperar la copia.')}};
hot?.ready?hot.ready(start)""")
(O/'index.html').write_text(s);shutil.copy('local.js',O/'local.js')
