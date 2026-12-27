"""Pone en el sitio el correo de contacto. Lo carga Marco en GitHub como variable RUMBO_CORREO. Si está vacía, no cambia nada."""
import hashlib,json,os,pathlib,re,sys
c=os.environ.get('RUMBO_CORREO','').strip()
if not c:sys.exit(print('Sin correo cargado'))
if not re.fullmatch(r'[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+',c):sys.exit('RUMBO_CORREO no parece un correo')
s=pathlib.Path(__file__).parent/'sitio'
(s/'contacto.js').write_text('window.CORREO='+json.dumps(c)+';\n')
w=s/'sw.js';t=w.read_text(encoding='utf-8');n=re.sub(r"const V='rumbo-(\w+)'",lambda m:"const V='rumbo-"+m[1]+hashlib.sha256(c.encode()).hexdigest()[:4]+"'",t,count=1)
assert n!=t;w.write_text(n,encoding='utf-8');print('Correo puesto')
