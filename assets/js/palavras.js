/* PROFE.IA · banco de palavras dos jogos (CC BY-NC-SA 4.0)
   ok: palavras corretas do campo das emoções, com o nível (1 fácil, 5 médio, 10 difícil = pontos)
   portunhol: [forma errada, forma correta]
   falsos: [palavra espanhola que engana, o que ela significa de verdade] */
window.PALABRAS = {
  ok: {
    1: ['alegría', 'tristeza', 'miedo', 'amor', 'feliz', 'triste', 'contento', 'alegre', 'calma', 'sorpresa', 'cariño', 'odio', 'rabia', 'susto', 'nervioso', 'tranquilo', 'risa', 'llanto', 'cansado', 'emoción', 'felicidad', 'paz', 'asco', 'enfado', 'contenta', 'nerviosa', 'cansada', 'enamorado'],
    5: ['vergüenza', 'nostalgia', 'orgullo', 'alivio', 'envidia', 'celos', 'ternura', 'ansiedad', 'soledad', 'asombro', 'ilusión', 'esperanza', 'enojo', 'enojado', 'enfadado', 'aburrido', 'asustado', 'preocupado', 'emocionado', 'agradecido', 'decepción', 'culpa', 'angustia', 'frustración', 'entusiasmo', 'confianza', 'timidez', 'valentía', 'compasión', 'satisfacción', 'molesto', 'dolido', 'avergonzado', 'orgulloso', 'celoso', 'cariñoso', 'aburrimiento', 'inquietud', 'gratitud', 'pena', 'ira', 'temor', 'gozo', 'afecto', 'irritación', 'nerviosismo', 'tímido', 'sorprendido', 'ilusionado', 'agobiado'],
    10: ['añoranza', 'desasosiego', 'agobio', 'morriña', 'pesadumbre', 'regocijo', 'júbilo', 'congoja', 'desazón', 'sosiego', 'recelo', 'rencor', 'bochorno', 'euforia', 'melancolía', 'resquemor', 'despecho', 'apenado', 'hastío', 'zozobra', 'desencanto', 'embeleso', 'arrepentimiento', 'desamparo', 'abatimiento', 'sobresalto', 'pavor', 'dicha', 'anhelo', 'remordimiento', 'desaliento', 'cólera', 'consternación', 'estupor', 'desconsuelo'],
  },
  portunhol: [
    ['tristesa', 'tristeza'], ['felicidadi', 'felicidad'], ['vergonha', 'vergüenza'], ['saudadi', 'nostalgia / añoranza'], ['raiva', 'rabia'],
    ['orgulho', 'orgullo'], ['ansiedadi', 'ansiedad'], ['nervozo', 'nervioso'], ['emosión', 'emoción'], ['esperansa', 'esperanza'],
    ['solidón', 'soledad'], ['chateado', 'molesto / fastidiado'], ['zangado', 'enfadado / enojado'], ['medo', 'miedo'], ['cansaço', 'cansancio'],
    ['felis', 'feliz'], ['carinho', 'cariño'], ['sozinho', 'solo'], ['ciúme', 'celos'], ['inveja', 'envidia'],
    ['surpresa', 'sorpresa'], ['alívio', 'alivio'], ['emosionado', 'emocionado'], ['decepsión', 'decepción'], ['esperança', 'esperanza'],
    ['contente', 'contento'], ['magoado', 'dolido'], ['preocupasión', 'preocupación'], ['felicidade', 'felicidad'], ['tranqüilo', 'tranquilo'],
    ['nostalgía', 'nostalgia'], ['angústia', 'angustia'], ['vergüensa', 'vergüenza'], ['sorpreza', 'sorpresa'], ['assustado', 'asustado'],
    ['orgulioso', 'orgulloso'], ['aborresido', 'aburrido'], ['amorozo', 'amoroso'], ['tímidez', 'timidez'],
  ],
  falsos: [
    ['embarazada', 'grávida (envergonhada = avergonzada)'], ['exquisito', 'delicioso (esquisito = raro)'], ['borracha', 'bêbada (borracha = goma)'],
    ['presunto', 'suposto (presunto = jamón)'], ['sobremesa', 'conversa depois da refeição'], ['rato', 'momento (rato = ratón)'],
    ['polvo', 'pó (polvo = pulpo)'], ['oficina', 'escritório'], ['propina', 'gorjeta'], ['largo', 'comprido (largo = ancho)'],
    ['apellido', 'sobrenome (apelido = apodo)'], ['contestar', 'responder'], ['brincar', 'pular (brincar = jugar)'], ['acordarse', 'lembrar-se (acordar = despertar)'],
    ['taza', 'xícara'], ['zurdo', 'canhoto'], ['cena', 'jantar (cena de filme = escena)'], ['salsa', 'molho'], ['berro', 'agrião (berro = grito)'], ['pelado', 'careca'],
  ],
};
