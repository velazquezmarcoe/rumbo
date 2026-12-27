"""Copia el sitio adentro de la app y le pone íconos y afiches. Uso: python3 preparar.py https://direccion-publica/"""
import pathlib,shutil,sys
aqui=pathlib.Path(__file__).parent;sitio=aqui.parent/'sitio';m=aqui/'app/src/main';url=sys.argv[1].rstrip('/')+'/'
shutil.rmtree(m/'assets/www',ignore_errors=True)
shutil.copytree(sitio,m/'assets/www',ignore=shutil.ignore_patterns('descargas','sw.js'))
(m/'assets/www/config.js').write_text(f"window.RUMBO_ARCA='{url}arca/';window.RUMBO_VIAJE='{url}viaje/';\n",encoding='utf-8')
for f,ic in(('arca','arca'),('viaje','rumbo')):
    d=aqui/f'app/src/{f}/res/drawable-nodpi';d.mkdir(parents=True,exist_ok=True)
    shutil.copy(sitio/f'iconos/{ic}-192.png',d/'icono.png');shutil.copy(aqui/f'afiches/{f}.png',d/'afiche.png')
