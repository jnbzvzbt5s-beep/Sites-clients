"""classes et animations écrites dans le CSS que ni le HTML ni le JS ne nomment"""
import re
h=open('/home/user/sm/out.html',encoding='utf8').read()
css=re.search(r'<style>(.*?)</style>',h,re.S).group(1); css=re.sub(r'url\([^)]*\)','',css); reste=h[h.index('<body>'):]
cl=set(re.findall(r'\.(-?[A-Za-z_][\w-]*)',re.sub(r'\{[^{}]*\}','{}',css)))
def vu(c): return re.search(r'(?<![\w-])'+re.escape(c)+r'(?![\w-])',reste)
m=sorted(c for c in cl if not vu(c)); print(len(cl),'classes ;',len(m),'absentes :',' '.join(m))
kf=set(re.findall(r'@keyframes ([\w-]+)',css)); print('animations inutilisées :',[k for k in kf if len(re.findall(r'(?<![\w-])'+re.escape(k)+r'(?![\w-])',css))<2 and not vu(k)])
