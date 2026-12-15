# 기가콩 다리 공방 빌드: src/ 의 기능별 파일을 합쳐 dist/index.html, dist/teacher.html 을 만든다
import os, shutil
S = 'src/'
def rd(f): return open(S + f, encoding='utf-8').read()
os.makedirs('dist', exist_ok=True)
st = rd('student.html')
for k, f in [('DB','db.js'),('ENGINE','engine.js'),('LEVELS','levels.js'),('ACCOUNT','account.js'),('GARAGE','garage.js'),('GALLERY','gallery.js'),('FORCELAB','forcelab.js'),('OFFICE','office.js'),('GAME','game.js'),('THEMES','themes.js'),('DRAW','draw.js')]:
    st = st.replace('/*%s*/' % k, rd(f))
open('dist/index.html','w',encoding='utf-8').write(st)
if os.path.exists(S+'teacher.html'):
    te = rd('teacher.html')
    for k, f in [('DB','db.js'),('ENGINE','engine.js'),('LEVELS','levels.js'),('TEACHER','teacher.js')]:
        te = te.replace('/*%s*/' % k, rd(f))
    open('dist/teacher.html','w',encoding='utf-8').write(te)
# 새 버전 알림: 내용으로 버전 번호를 만들어 화면과 version.json 에 같이 넣는다
import hashlib, json
paths = ['dist/index.html'] + (['dist/teacher.html'] if os.path.exists('dist/teacher.html') else [])
body = ''.join(open(p, encoding='utf-8').read() for p in paths)
ver = hashlib.md5(body.encode('utf-8')).hexdigest()[:10]
upd = '<script>' + rd('update.js').replace('__BUILD_V__', ver) + '</script>\n</body>'
for p in paths:
    h = open(p, encoding='utf-8').read()
    i = h.rfind('</body>')
    open(p, 'w', encoding='utf-8').write(h[:i] + upd + h[i + 7:])
json.dump({'v': ver}, open('dist/version.json', 'w'))
if not os.path.exists('dist/config.js'):
    shutil.copy(S+'config.js','dist/config.js')
print('built', os.path.getsize('dist/index.html'), os.path.getsize('dist/teacher.html') if os.path.exists('dist/teacher.html') else 0)
