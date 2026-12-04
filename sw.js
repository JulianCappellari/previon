"use strict";
/* Generado por tools/build-sw.js. */
const VERSION = "8dfd27d92d1be0e0";
const FILES = {
  "app.js": "f6a38b1e37f5dfdd6806583ff067a4f7c82d818d3e238ae54ed40fb7c9ec7c07",
  "assets/codigo.webp": "2ea64e155286113b64e65723b22a28821132f17a297bd2c39720182351173062",
  "assets/domino.webp": "8f0c9a54a8ac98c9968c684e84403287545427997e5648a192882c6f6835950d",
  "assets/favicon.png": "6a4fa1e2fb60e807155442911c2e4a5faef7fcbe47d35f4a8fb4663a1e3014b3",
  "assets/futbol.webp": "41e64cf5a040922668061885b7d5ae1b95859c4ea87370a7f59a4e66bb1e12ad",
  "assets/icons/apple-touch-icon.png": "8b7dd4357f7ee3b094860cfae87c5cfa8b588f79eacfb6a6b1e9547020bf9491",
  "assets/icons/icon-192.png": "289d79ff7a25a582dc95138f49c9d9adabd6fe2c7c4e3ddbfb1484ec7b2894c2",
  "assets/icons/icon-512.png": "2ac9335ad7bdb46783e4b06b32dba34df6b06e48a27236df70e504aff775e217",
  "assets/icons/maskable-512.png": "0058f07e3d5f68234ade92b582a6ffea73e230f4e964cc0474bf39db99f41be4",
  "assets/lectura.webp": "a3fb2b8bf2c6dcb4d8f867940ca2ac622cc5e6e3918306788320137d33f49e61",
  "assets/pacto.webp": "39ff4953642bf79e3880023e95280a3021b05f93ef7bc0dbf15574a13faacba7",
  "assets/previon.webp": "4560cfcc0330e9fe9f6e46958b564a10638b4e3bbd8d2f3fa7fad3b688c72af9",
  "assets/subasta.webp": "4abc0ceeea946861092bf37a02e2868aaa984af36600ae3f4460ee1328a1ddf8",
  "data.js": "bb5ef913416b5d5695c1cdbf96553af36f34e20ddefbb10d598725957949c8be",
  "engine.js": "0fe6c452072a3caca2cd56905141085354fb276f9069182a4b67a785907692ab",
  "games/abogado-diablo-sa.js": "641475d2f7871c068931864ce154c7031850c6c820a53dfdbd88454b60ad0e02",
  "games/all-in.js": "e0c43503537e6d96f194cae52a9cd953735f059e1b7415a39d1140be97a58f46",
  "games/bolsa-valores.js": "040b9fb5f5599b15177dc4e5c562624a2af78b90b3e35403655fe135e898c984",
  "games/bomba-reglas.js": "650adcf38f84eca347c3f4c2b9f6ea040ba2b9bf2dae612da0a4ccdda352d5f4",
  "games/calculo-numerico.js": "99eb7250084850b97269e24d251a4b09457fcfa0d90b482818be96688c3fc687",
  "games/cartel-medianoche.js": "900dd08565ad51f701289ae2e051e8822c79dabe305d3fdd7e2deaab348fc9f6",
  "games/censo.js": "fc993dba9051bfcc895bce93deb5c8697a7e4df05f170550811cc694dafe9bd9",
  "games/coartada.js": "939de147980da031976f4b6617c99dfeb9969416bcea8b724ce1a98eb6d23188",
  "games/codigo-bunker.js": "0dfc8aff5412e77563d498fedab21ddb0038208cfdd535f181c40f22addefab1",
  "games/congreso.js": "28dbcf7cd278b416479ad76221547ab4a87da5582032ac2f02df8b3a09349898",
  "games/consignas-mesa.js": "fb3cf811e73fff2a8427bbc3a090ef965d79f7ac54ad1a134f094112405e12d6",
  "games/contrabando-datos.js": "84676a7866621e6f6c6fe9d5367f3011d977c128a258fe00a2e23e7f9a2395b1",
  "games/contrabando.js": "d7a5e54152b70551336cd4697d758897a64ee5505964c5ec1ee44a67fbf31ca2",
  "games/cronicas-paralelas.js": "921e840d9e7581b17684b8b0934d06622ae2e58d741235e5d5b8c2164ad777a1",
  "games/decreto.js": "8e016ca88cec981e903bb18201d0b6d883770221d9117d642799f910847039a9",
  "games/desactivacion-ciegas.js": "2f64f1f722fd56ba59d445111af25a374c8f2071e043340b9fd946046f69c995",
  "games/diccionario-extincion.js": "92d86f74dfdc5663a46ffd4a15ff6954ac3fa1b54dc5b8591eddcf396522d482",
  "games/doblaje-emergencia.js": "f7959d79b31a40f452929c66461f7445526aca41f3137d209a75067376506bd1",
  "games/doble-agente.js": "c4213c7133aee9903d34cda3351c56ce1654f43c3200e9dd9a6f8bce27d7a9c6",
  "games/duracion.js": "db2f26a014129ce82c08f06bd6ac006ec6571098b3b32d8cef80d8a29fc0f003",
  "games/efecto-mariposa.js": "7fe6a9bc1961b98414f0eb4e578b3339ff0cb3e4b721975dbd1984ad9b9c3b80",
  "games/el-oraculo.js": "5037fee024d6951987949e95ad37c7a7e61f1492982195b5971dbce3ab5ce7d7",
  "games/el-profugo.js": "12cf3319f7a276d26bcdc73adc9070d830607bd8c5a7f66e136bd1c1531bfb3e",
  "games/el-relator.js": "610cfd5fb0eaf1d30a18b23e32300c3012a73ad800856d52aaac2762322ea9e8",
  "games/ensayo-contrarreloj.js": "50fc46a10f75d94797d01697bde289c41b6846caec74523470efb4ea58ef67e2",
  "games/escena-oculta.js": "f25c971d8275bb9035e3bef1ecf1884be2ceed1b57b056fcbf9f66252547bbe2",
  "games/expedicion-antartica.js": "fef52ed0289138d486472d9f8d0574ed4a9f5ef87c5913179e88c0e4e4e0f5f7",
  "games/expediente.js": "067f9c430200b80b22510bbe0e153617be0c6583b8caccc81e29e68e5e457560",
  "games/farol-enciclopedico.js": "64447bc0e43d5936a4ac713df6dbcf82d6764adc6d438ac8cba668600f0c6432",
  "games/futbol-banco.js": "9feaab217b650e1c44ca74863476ccf9e5a0247a71ad8beac01e4567422a5feb",
  "games/futbol-fabrica.js": "ffb4e6211ca1281c028d2a6f3bc77d69ea8848afa88e886497d07421bc638ad9",
  "games/futbol-formatos.js": "585c92ce56088f7170007f65397f51bb39b38cb700bf7510fbc2249edbb375f1",
  "games/futbol-grafo.js": "811e3748a96422b241a6b34f1dce58df81876df86e60dbd9ae1717603adb2840",
  "games/futbol-inferencias.js": "b1413a30b0e99945116e212e22aaa642b96bee9d093b842691dce26e211e2f42",
  "games/futbol-variantes.js": "54f9597075d1a9c16f738965b9f2e1eb79af39ad640ab4a26d647d42f89187a7",
  "games/golpe-banco.js": "24cf62e219f8a9e15318c5c7ba0ef661015986f8919f07398fce5e9e0623549d",
  "games/grafo-planificacion.js": "c1d71d865d69e3fa8c919654c3b7b36b530511dce549361282377d2db8087c18",
  "games/grafo-reparto.js": "50e905ca693376effb4d71ca1a1484c81b206dc8f1cbaddbbd954b6d48e24f34",
  "games/grafos.js": "bf73b090806a9ea58a36e39ed6fe5c974ad27d7984e3cff7f52532d0b7db07db",
  "games/hilo-rojo.js": "ab75c6905ac8d2bf6a5becdbe6dca4f16432f59fed2721a49a3fb1d37a5ac485",
  "games/hipotesis.js": "c85740ee73a58de378b79bce5fe069bef60b5ec1aa7b5ffc984363e439719fec",
  "games/infiltrado-seleccion.js": "541748561c39b010bf287f3280955ddf9fac83f2200b71cad0d576c542d851fa",
  "games/interruptor.js": "1d1826c4625656ca129bdedcf2378760a0a224de1340cc5d26642c524f9a21bf",
  "games/la-pared.js": "5d44111ac1361438b0b786a8299707c3e90c067c45561a46b5e825d79676240f",
  "games/laberinto-pareto.js": "74e52492471c467b9b0913554e874735c02a7bb14b83e9df18b65cf44cd32c5a",
  "games/laboratorio.js": "d206f73a1860d1ddc99b928ed520bd4220a657f8a499953d721e4585dbcae65e",
  "games/lo-saco-en-3.js": "8f4f9b87abdeff0ae918a2cdfad9238379f8019049f4643f7d9ae798128bf028",
  "games/margen-error.js": "458cc76e2f962a7a4750d472d043e3a63a9502e53d908dd018dfe46ca3418ee1",
  "games/mercado-pases.js": "b7ba4bfd425243b479fb8a91f4c3df0c2d7d5dc0a93817d0394e97e0dd3ec3f1",
  "games/monopolio-favores.js": "7390b9f98b2ebb9b476bd361754f7df09ab065ecd63b2846d6a584b63d642b5a",
  "games/nuestra-historia.js": "d62de1a1c944e46b471b38911826b8637c172354d6a4c8fed3aef0d2d998ffeb",
  "games/paciente-cero.js": "5bceb7f20ed06a67b3fba02912c9e1a774454e987bca94185c8754418e2bc5ae",
  "games/pacto-caballeros.js": "546bceb491f0913cf0302f2d0401ab007d1a0fccd395ed35f2ffdfa5abdfb672",
  "games/partido-arreglado.js": "57a11b3f39f5492c9771c3d2089498e1e1862e4c7b5d078a69fd364dcf3f04ee",
  "games/pizarra-dt.js": "19a2c7769c36e05b7ef5cced5e7a4d34c9ebc0b74d40baf7e971dcd598cfa65c",
  "games/planificador-copa.js": "93a28238f25436284f68ea9c702dfbf08f07725b62e0b5f2b2b9dfbf299d75a6",
  "games/poligrafo-social.js": "912629c1043f705a3b516b2fec483ae8d2e82b2786f42d0d5106fb80b7f91469",
  "games/prestado.js": "bb0b0d240b68694c427ddcc2230345aa1443683cb7993c3aec390e09b13f0e08",
  "games/previsible.js": "61d66496588063f066bb0f1d5db3287bd4df1daf7932c10e5f7af4a68b0f19fa",
  "games/que-preferis.js": "0a90bafc258e7b832906cabecc73cbc28db33f22f160e42639acc00343505655",
  "games/quien-crack.js": "221f610aa664b2982ae89f62a41e34ea665cd4bf4297256f0016f0b8abab7ca3",
  "games/recomendador.js": "2062feebba903b1fee650ba576456fe891418f68035f7a1e63ff27a7a10ee638",
  "games/refugio.js": "124dc35b81f83efbab16c7e81d2f9014b072dc0afe0e3c92d4a4c32e9dfbc691",
  "games/rueda-reconocimiento.js": "ce322cfadf06a76ea1c19d2c0692d165e53276a42256c749874ce0975b68eaf5",
  "games/sala-espejos.js": "25d4ca5c1754d7a5a41c4b48fbc9c14179d9988c741a350e5dead3e7d0a89248",
  "games/sobreviviente.js": "0ec745e0612f79f42bf5c4020546511a01d40982f34e89157dab1f25f56e67a7",
  "games/social-mesa.js": "15ac6798d7ebfb96b8a4e33a65cd0223c5b08bae429d4b6baf1cb32ab86e01a3",
  "games/social-palabras.js": "c4073783ab8e713b31ffdf563341236afa2a2fbb40781b5ee746582824f0ef5d",
  "games/social-roles.js": "cbdfd36eb693f41d1138cc4cd08d7e9a08397b1383b144341fe328d1a4c17a7e",
  "games/social-variantes.js": "ef5aca2db9ad141e2e802a9e7bbea63de64e0257b6d2807afe16639555ef59b2",
  "games/subasta-tiempo.js": "ac334411271eb32b7eb482efdd9af9056764f43886534d0be6bdf5c4ca583ee4",
  "games/telepatia.js": "1192e1f2c11865047183aea4aba15f30cdb34de2eb6148d77213e14906fbdbf3",
  "games/titulares-manana.js": "abe9f3939f381c2d264c8b6212c117a863f2ca0995f86e9b815eead11e0c0baa",
  "games/tribunal-medianoche.js": "e3afe7dd975916740fc995e2c55a636baace3d6d0ad93f980ee8f1ac8c9ccb82",
  "games/trunfo-ciegas.js": "b397a7816c8d8e18a0eebb5d047c0ee0a71ad81047937703f6d6178977fab98d",
  "games/ultimo-vuelo.js": "263065f4812ebeeac8b7c8a38f2693c476426090cc85b74c4c337c921ee82b7b",
  "games/var-cabina.js": "9dbe915d93a720e4cb7f35271b3aad80fc00c25586dfa257fab087ad91cd641a",
  "index.html": "31775f3ceb76b04130ab94672e6c713f9409a35b28d861553582c21f04ac659c",
  "kit.js": "112a029fd024c050871a7629f68b2bf2a2082343654614f2179a1d5abf72213e",
  "manifest.webmanifest": "6ebe2318a77e25c454626aa26c192472f5d9fa44f2e28b02780eaab3934470cb",
  "pwa.js": "581a5b601c5fd0652233d5b8eca72bcdcdae0c8fe409688bb3f247c371a16ab8",
  "styles.css": "7a86784a7039415943d2d7cad4a5247f2b2dc1f701e778bc614a616430e09f7d"
};

const SCOPE = self.registration.scope;
const ENTRY = new URL("index.html", SCOPE).href;
const CACHE_PREFIX = "previon:" + SCOPE + ":";
const CACHE = CACHE_PREFIX + VERSION;
const ENTRIES = new Map(Object.entries(FILES).map(([name, hash]) => [new URL(name, SCOPE).href, hash]));

async function precache() {
  // Cache only a complete, matching release. A failed update leaves the running release in place.
  const responses = await Promise.all([...ENTRIES].map(async ([url, expected]) => {
    const response = await fetch(url, { cache: "reload", redirect: "error" });
    if (!response.ok) throw new Error("No se pudo guardar " + new URL(url).pathname);
    const digest = await crypto.subtle.digest("SHA-256", await response.clone().arrayBuffer());
    const actual = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
    if (actual !== expected) throw new Error("El recurso no corresponde a esta versión: " + new URL(url).pathname);
    return [url, response];
  }));
  const cache = await caches.open(CACHE);
  try {
    for (const [url, response] of responses) await cache.put(url, response);
  } catch (error) {
    await caches.delete(CACHE);
    throw error;
  }
}

self.addEventListener("install", event => event.waitUntil(precache()));

self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE).map(key => caches.delete(key))
  )).then(() => self.clients.claim()));
});

self.addEventListener("fetch", event => {
  const { request } = event;
  if (request.method !== "GET") return;
  const target = new URL(request.url);
  target.search = "";
  target.hash = "";
  const key = target.href === SCOPE ? ENTRY : target.href;
  if (!ENTRIES.has(key) || (request.mode === "navigate" && key !== ENTRY)) return;
  event.respondWith(caches.open(CACHE).then(cache => cache.match(key)).catch(() => undefined)
    .then(cached => cached || fetch(request)));
});
