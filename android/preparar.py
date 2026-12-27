"""Copia el sitio adentro de la app, para la primera vez sin internet, y le pone íconos y afiches."""
import pathlib,shutil
aqui=pathlib.Path(__file__).parent;sitio=aqui.parent/'sitio';m=aqui/'app/src/main'
shutil.rmtree(m/'assets/www',ignore_errors=True)
shutil.copytree(sitio,m/'assets/www',ignore=shutil.ignore_patterns('descargas'))
for f,ic in(('arca','arca'),('viaje','rumbo')):
    d=aqui/f'app/src/{f}/res/drawable-nodpi';d.mkdir(parents=True,exist_ok=True)
    shutil.copy(sitio/f'iconos/{ic}-192.png',d/'icono.png');shutil.copy(aqui/f'afiches/{f}.png',d/'afiche.png')
