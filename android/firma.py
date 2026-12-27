"""Arma la llave de firma a partir de la frase secreta RUMBO_CLAVE: la misma frase da siempre la misma llave, y no se guarda en ningún archivo del repositorio."""
import datetime,hashlib,hmac,os,sys
from cryptography import x509
from cryptography.hazmat.primitives import hashes,serialization
from cryptography.hazmat.primitives.asymmetric import rsa
from cryptography.x509.oid import NameOID
frase=os.environ['RUMBO_CLAVE'].strip()
if len(frase)<24:sys.exit('RUMBO_CLAVE tiene que tener al menos 24 letras')
raiz=hashlib.scrypt(frase.encode(),salt=b'ar.rumbo/firma/1',n=2**17,r=8,p=1,maxmem=2**28,dklen=64)
def azar(que,i,bits):
    b=b'';k=0
    while len(b)*8<bits:b+=hmac.new(raiz,f'{que}/{i}/{k}'.encode(),hashlib.sha512).digest();k+=1
    return int.from_bytes(b[:bits//8],'big')
def es_primo(n,que):
    if any(n%p==0 for p in(3,5,7,11,13,17,19,23,29,31,37,41,43,47)):return False
    d,s=n-1,0
    while d%2==0:d//=2;s+=1
    for r in range(40):
        x=pow(azar(que+'/mr',r,n.bit_length()-8)+2,d,n)
        if x in(1,n-1):continue
        for _ in range(s-1):
            x=x*x%n
            if x==n-1:break
        else:return False
    return True
def primo(que,bits=2048):
    i=0
    while True:
        n=azar(que,i,bits)|(3<<(bits-2))|1;i+=1
        if (n-1)%65537 and es_primo(n,que):return n
p,q=primo('p'),primo('q')
if p<q:p,q=q,p
e=65537;d=pow(e,-1,(p-1)*(q-1))
llave=rsa.RSAPrivateNumbers(p,q,d,d%(p-1),d%(q-1),pow(q,-1,p),rsa.RSAPublicNumbers(e,p*q)).private_key()
n=x509.Name([x509.NameAttribute(NameOID.COMMON_NAME,'Rumbo')])
f=datetime.datetime(2026,12,1)
cert=x509.CertificateBuilder().subject_name(n).issuer_name(n).public_key(llave.public_key()).serial_number(1).not_valid_before(f).not_valid_after(f.replace(year=2066)).sign(llave,hashes.SHA256())
destino=sys.argv[1]
if destino.endswith('.p12'):
    from cryptography.hazmat.primitives.serialization import pkcs12
    open(destino,'wb').write(pkcs12.serialize_key_and_certificates(b'rumbo',llave,cert,None,serialization.BestAvailableEncryption(frase.encode())))
print('Huella:',cert.fingerprint(hashes.SHA256()).hex())
