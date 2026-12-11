import html, re
FOLDER = "https://drive.google.com/drive/folders/1At2DteMv5jVVoZ25DNa1KMoLh5Bi5VPU?usp=sharing"
def d(i): return f"https://drive.google.com/file/d/{i}/view"

VOLS = [
 ("vol1", "Volume 1", "Guia do professor", "Princípios do PROFE.IA, percurso, organização da turma no Classroom, leitura guiada, acolhimento emocional, ética e licença.", 26, "1eCg784ZOCXaei7TzFon34uTxasNOkJds", "#1F5566"),
 ("vol2", "Volume 2", "Manual de curadoria digital", "Como buscar, avaliar, organizar, contextualizar e compartilhar fontes, com licenças, planilha e exemplo resolvido.", 18, "1muaSO1mxPDdCmF6UMhyhrEf453tbtuPP", "#56662A"),
 ("vol3", "Volume 3", "Manual do Gemini Notebook e do Gemini", "Criar cadernos de estudo ancorados em fontes, escrever a instrução personalizada e usar o estúdio e a Aprendizagem guiada.", 22, "1HtR7jzMUYFYg8jG5YCBiFu_uYMlv4T7N", "#B0482A"),
 ("vol4", "Volume 4", "Guia de prompts", "Estrutura em cinco partes, diagnóstico de respostas, 30 prompts completos e 6 prompts para a turma estudar sem terceirizar.", 31, "1Anl3fLg-_q4AbEHQ0C9ehvPuB4SVn3qz", "#9A6510"),
]
PUB = [
 ("hidalgo", "Del hidalgo al mangá", "Tradução intralinguística e intersemiótica do *Quijote* (capítulos I e VIII): ler, reescrever, desenhar e dar voz.", 51, "1dn6XW3dQrEpgsNTkYoYPVlQIVt_rxGun", "#1F5566"),
 ("yonkoma", "Del pícaro al yonkoma", "Emoções, riso e tradução no *Lazarillo de Tormes*, do romance picaresco à tira em quatro quadros.", 43, "1osbWt-Wh2w-e6eg2UroIRBl7FBMZewfF", "#A3262A"),
]
ACTS = [
 (1, "Cartas que cruzan fronteras", "Carta pessoal", 3, "Escrever uma carta a um jovem de outro país hispano-falante, com a IA como leitora que faz perguntas.", 27, 30, "1njxc6G0Tui_oPvQfSqG7Vf_wT6V4UWeF", "1VIdoNjyv9OTXVh7Smzxfiyte1mS49Wlb", "1sdVduWFwwpR_ybRdMgr1mc0VUhYGPaTC", "#1F5E8C"),
 (2, "Cuentos que nos cuentan", "Conto breve", 4, "Ler um conto, mostrar emoções com expressões idiomáticas e escrever em grupo um conto próprio.", 29, 32, "1ua3yATvWPjPTkq-iE-P9_30omR4CxFwM", "1cqUTq1xAVIxX621fhJctqTCLr3M2VVMO", "1dtCokfXJ9jV12A99cLC5bQQF2lqu-rG1", "#6B3A8C"),
 (3, "Historias de mi familia", "Narrativa familiar", 4, "Entrevistar alguém da família ou da comunidade, recontar a história em espanhol e explicar palavras sem tradução.", 28, 31, "11fP32cKmwEmVs581gODwsqAihoXPDvoK", "1dAeHaw2CD4rBiS7C-6FFxwJg__IdEuVq", "1XihqJBqP0nZpH_5D1rCE6dljyx1ozApb", "#A3262A"),
 (4, "Leemos juntos", "Crônica literária", 3, "Ler uma crônica com o Gemini Notebook como assistente de dúvidas e construir a interpretação em roda.", 26, 30, "1pxa_dFNprhHumWQK8Qv51tOOWVI6xUwE", "1-Qnt-zCzgczG96Sa9IYMkcDpNHym4EdZ", "1jRGrvvYmjsFbX_CXDnHukMILmSfNTe3o", "#2E7356"),
 (5, "Nuestro diccionario de las emociones", "Verbete de dicionário", 5, "Construir um dicionário bilíngue de emoções com definições próprias, expressões, falsos amigos e usos regionais.", 27, 32, "1-bt7ZxOfsT9HezKTjkYEERAVtYGLW-Ey", "1ZI0A0Pt0xzqDoeycsDqkqkrBY1JtEtJj", "1HJHx1xzGjiTBHUY0SvOcwj2PFG1Q9a6m", "#B03A64"),
]
PROMPTS = [
 ("Professor", "Planejar uma sequência", "ROL: Eres un profesor de español como lengua adicional con experiencia en Enseñanza Media en Brasil.\nCONTEXTO: Mis alumnos tienen [16] años y nivel [A2–B1]. La unidad es [nombre] y el objetivo es [objetivo].\nTAREA: Diseña una secuencia de [4] clases de 50 minutos.\nFORMATO: Una tabla por clase: Momento, Tiempo, Qué hace el profesor, Qué hacen los alumnos.\nLÍMITES: Sin datos personales de los alumnos. La IA ayuda, pero no escribe por ellos. Ofrece una alternativa sin internet."),
 ("Professor", "Escrever uma devolutiva", "ROL: Eres un profesor de español que da devolutivas amables y útiles.\nCONTEXTO: Este es el texto de un alumno, sin nombre: [texto]. La rúbrica es: [rúbrica].\nTAREA: Escribe dos puntos fuertes, un solo aspecto para mejorar y una pregunta que lo ayude a revisar.\nFORMATO: Máximo 80 palabras, empezando por el contenido.\nLÍMITES: No pongas nota. No reescribas el texto."),
 ("Estudante", "Pista, não correção", "Este es mi texto: [texto sin datos personales]. No lo corrijas ni lo reescribas. Dime en qué frase hay un error y de qué tipo es (verbo, palabra, ortografía). Yo intento arreglarlo y después te lo muestro."),
]

def e(s): return html.escape(s)
def it(s): return re.sub(r"\*([^*]+)\*", r"<em>\1</em>", e(s))

DL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m0 0-5-5m5 5 5-5M4 19h16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
def btn(url, label, kind="", icon=True):
    return f'<a class="btn {kind}" href="{url}" target="_blank" rel="noopener">{DL if icon else ""}<span>{label}</span></a>'

vols = "".join(f'''<article class="book reveal" style="--c:{c};--d:{n*80}ms">
  <div class="cover"><img src="assets/covers/{k}.webp" alt="Capa: {e(t)}" loading="lazy" width="496" height="702"></div>
  <div class="meta"><span class="kick">{v} · {p} páginas</span><h3>{e(t)}</h3><p>{e(desc)}</p>{btn(d(i), "Baixar PDF")}</div></article>''' for n, (k, v, t, desc, p, i, c) in enumerate(VOLS))

pub = "".join(f'''<article class="feature reveal" style="--c:{c}">
  <div class="cover"><img src="assets/covers/{k}.webp" alt="Capa: {e(t)}" loading="lazy" width="496" height="702"></div>
  <div class="meta"><span class="tag">Guia publicada · {p} páginas</span><h3>{e(t)}</h3><p>{it(desc)}</p>{btn(d(i), "Baixar a guia")}</div></article>''' for k, t, desc, p, i, c in PUB)

acts = "".join(f'''<article class="act reveal" style="--c:{c}">
  <div class="act-art"><span class="num">0{n}</span><div class="fan"><img src="assets/covers/c{n}.webp" alt="Capa do caderno do professor: {e(t)}" loading="lazy" width="496" height="702"><img src="assets/covers/g{n}.webp" alt="Capa da guía: {e(t)}" loading="lazy" width="496" height="702"></div></div>
  <div class="act-body"><div class="chips"><span>{g}</span><span>{a} aulas</span><span>A2–B1</span></div><h3 lang="es">{e(t)}</h3><p>{e(desc)}</p>
  <div class="btns">{btn(d(gi), f"Guía didáctica <small>{gp} p.</small>")}{btn(d(ci), f"Caderno do professor <small>{cp} p.</small>", "alt")}{btn(d(fi), "Fontes do Gemini Notebook", "ghost")}</div></div></article>''' for n, t, g, a, desc, gp, cp, gi, ci, fi, c in ACTS)

prom = "".join(f'''<div class="prompt reveal"><div class="ph"><span class="who">{e(w)}</span><span class="what">{e(l)}</span><button class="copy" type="button" aria-label="Copiar o prompt {e(l)}">Copiar</button></div><pre lang="es">{e(x)}</pre></div>''' for w, l, x in PROMPTS)


SITE = "https://nataliacastanheira.github.io/profe-ia/"
NAV = [("formacao", "Formação", None), ("guias", "Guías", None), ("practica", "Jogos", None), ("lab", "Laboratório", "laboratorio.html"),
       ("diccionario", "RAE", None), ("fund", "Fundamentos", "fundamentos.html"), ("ia", "Uso de IA", "uso-de-ia.html")]

def header(cur):
    links = []
    for k, label, href in NAV:
        if href: url = href
        else: url = f"#{k}" if cur == "index" else f"index.html#{k}"
        cls = ' class="on"' if href and href.startswith(cur) else (' class="hot"' if k == "lab" and cur != "laboratorio" else "")
        links.append(f'<a href="{url}"{cls}>{label}</a>')
    home = "#inicio" if cur == "index" else "index.html"
    return f"""<a class="skip" href="#conteudo">Pular para o conteúdo</a>
<div class="progress" aria-hidden="true"><i></i></div>
<header class="top">
  <a class="logo" href="{home}" aria-label="PROFE.IA, início">PROFE<span>.IA</span></a>
  <div class="tools">
    <button type="button" class="a11y-btn" aria-expanded="false" aria-controls="a11y" title="Acessibilidade"><span aria-hidden="true">Aa</span><span class="sr">Opções de acessibilidade</span></button>
    <input type="checkbox" id="menu"><label for="menu" class="burger" aria-label="Abrir ou fechar o menu"><i></i><i></i><i></i></label>
  </div>
  <nav aria-label="Seções">
    {''.join(links)}
    <a class="cta" href="{FOLDER}" target="_blank" rel="noopener">Arquivos</a>
  </nav>
  <div class="a11y" id="a11y" hidden>
    <b>Acessibilidade</b>
    <div class="row"><button type="button" data-a="fs-" aria-label="Diminuir letra">A−</button><button type="button" data-a="fs0">A</button><button type="button" data-a="fs+" aria-label="Aumentar letra">A+</button></div>
    <label class="check"><input type="checkbox" data-a="hc"> Alto contraste</label>
    <label class="check"><input type="checkbox" data-a="rm"> Reduzir animações</label>
    <label class="check"><input type="checkbox" data-a="sp"> Mais espaço entre letras e linhas</label>
    <label class="check"><input type="checkbox" data-a="ul"> Sublinhar links</label>
    <p class="small">Tradução para Libras: botão azul do VLibras, à direita da tela.</p>
  </div>
</header>"""

FOOTER = f"""<footer>
  <div class="wrap two">
    <div><a class="logo" href="index.html">PROFE<span>.IA</span></a><p class="motto">Quem escreve <em>é o estudante.</em></p>
      <p class="fl"><a href="fundamentos.html">Fundamentos</a> · <a href="fundamentos.html#citar">Como citar</a> · <a href="uso-de-ia.html">Declaração de uso de IA</a> · <a href="index.html#etica">Ética e licença</a> · <a href="#instalar" data-install>📲 Instalar o app</a></p></div>
    <div class="credits"><p><b>Natália Castanheira Arita</b><br>Orientação: Profa. Dra. Arelis Felipe Ortigoza Guidotti</p><p>Mestrado Profissional em Letras Estrangeiras Modernas (MEPLEM)<br>Universidade Estadual de Londrina · 2026</p><p>Licença CC BY-NC-SA 4.0 · Produzido com auxílio de ferramentas de IA (<a href="uso-de-ia.html">ver declaração</a>)</p></div>
  </div>
</footer>
<a class="totop" href="#conteudo" aria-label="Voltar ao topo">↑</a>
<div vw class="enabled"><div vw-access-button class="active"></div><div vw-plugin-wrapper><div class="vw-plugin-top-wrapper"></div></div></div>
<script src="assets/js/pwa.js" defer></script>
<script src="https://vlibras.gov.br/app/vlibras-plugin.js" defer></script>
<script>addEventListener('load',function(){{try{{new window.VLibras.Widget('https://vlibras.gov.br/app')}}catch(e){{}}}});</script>"""

HEAD = open("partials/head.html").read()
PAGES = [
  ("index", "index.html", "PROFE.IA · Espanhol, emoções e Inteligência Artificial", "Repositório educacional aberto com guias didáticas, cadernos do professor, manuais, prompts e jogos para ensinar e aprender espanhol com Inteligência Artificial, cuidado emocional e interculturalidade.", ["palavras.js", "jogos.js", "jogos2.js"]),
  ("laboratorio", "laboratorio.html", "Laboratório · PROFE.IA", "Termómetro de emociones, lectura guiada y grabadora segura, mi emocionario, define con tus palabras, un idioma muchas voces, el mapa de las emociones y expresiones y el chat de jergas.", ["voces.js", "mapa-geo.js", "mapa.js", "lab.js", "chat.js"]),
  ("fundamentos", "fundamentos.html", "Fundamentos · PROFE.IA", "Os fundamentos teóricos do PROFE.IA: filtro afetivo, emoções relacionais e tradução, ligados a cada guia, jogo e atividade.", []),
  ("uso-de-ia", "uso-de-ia.html", "Declaração de uso de IA · PROFE.IA", "Como ferramentas de Inteligência Artificial foram usadas na produção do PROFE.IA.", []),
]
for cur, out, title, desc, js in PAGES:
    body = open(f"tpl_{cur}.html").read()
    body = (body.replace("{{VOLS}}", vols).replace("{{PUB}}", pub).replace("{{ACTS}}", acts)
            .replace("{{PROMPTS}}", prom).replace("{{FOLDER}}", FOLDER).replace("{{VOL4}}", d(VOLS[3][5])))
    head = HEAD.replace("{{TITLE}}", title).replace("{{DESC}}", desc).replace("{{URL}}", SITE + ("" if out == "index.html" else out))
    scripts = '<script src="assets/js/main.js" defer></script>\n' + "".join(f'<script src="assets/js/{j}" defer></script>\n' for j in js)
    html_ = f"{head}\n<body class=\"p-{cur}\">\n{header(cur)}\n{body}\n{FOOTER}\n{scripts}</body>\n</html>\n"
    open(out, "w").write(html_)
    print("ok", out, len(html_))

# service worker com lista de pré-cache e versão pelo conteúdo
import hashlib, os, json
files = [p for _, p, *_ in PAGES] + ["manifest.webmanifest", "assets/style.css", "assets/og.png"]
for d_ in ["assets/js", "assets/fonts", "assets/icons", "assets/covers"]:
    files += sorted(f"{d_}/{f}" for f in os.listdir(d_))
h = hashlib.sha1()
for f in files: h.update(open(f, "rb").read())
open("sw.js", "w").write(open("sw.tpl.js").read().replace("{{VER}}", h.hexdigest()[:10]).replace("{{FILES}}", json.dumps(files)))
print("ok sw.js", len(files), "files")
