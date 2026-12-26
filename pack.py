"""Pack the local web build for single-file distribution. Standard library only."""
import re, json
from pathlib import Path
from base64 import b64encode
root=Path(__file__).resolve().parent
site=root/'site'
html=(site/'index.html').read_text()
js=(site/'game.js').read_text()
used=set()
def inline(path):
    used.add(path.name)
    mime={'.woff2':'font/woff2','.webp':'image/webp','.png':'image/png'}[path.suffix]
    return 'data:'+mime+';base64,'+b64encode(path.read_bytes()).decode('ascii')
styles=''
for part in ['styles','moon','ember']:
    link='<link rel="stylesheet" href="./'+part+'.css">'
    assert link in html
    html=html.replace(link,'')
    styles+=(site/(part+'.css')).read_text()+'\n'
replacements={}
def embed_css(m):
    name=m.group(1)
    if name not in replacements:replacements[name]='--asset-'+name.replace('.','-')
    return 'var('+replacements[name]+')'
styles=re.sub(r'url\([\'"]?(?:\./)?([a-z0-9_-]+\.webp)[\'"]?\)',embed_css,styles)
styles=':root{'+''.join(f'{var}:url({inline(site/name)});' for name,var in replacements.items())+'}\n'+styles
styles=styles.replace('url(vaz.woff2)','url('+inline(site/'vaz.woff2')+')')
html=html.replace('</head>','<style>'+styles+'</style>\n</head>')
assert '/*ASSET_URLS*/{}' in js
urls={p.stem:inline(p) for p in sorted(site.glob('*.webp')) if p.name not in replacements}
for key in ['champions','fiends','prizes','divine','lords','arc','nova']+['grove'+str(i) for i in range(10)]:
    assert key in urls,key
js=js.replace('/*ASSET_URLS*/{}',json.dumps(urls,separators=(',',':'))).replace('</script>',r'<\/script>')
html=html.replace('<script src="./game.js"></script>','<script>\n'+js+'\n</script>')
html=html.replace('</html>','<!--\n'+(root/'licenses/OFL.txt').read_text()+'\n-->\n</html>')
assert 'href="./' not in html and 'src="./' not in html and '/*ASSET_URLS*/' not in html
out=root/'Bladefall-v11-Emberwild.html'
out.write_text(html)
print(f'{out.name}: {out.stat().st_size:,} bytes; {len(urls)} in-engine sheets and maps; CSS: {list(replacements)} + Vazirmatn')
