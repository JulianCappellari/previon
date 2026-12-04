"use strict";
/* Generado por tools/build-sw.js. */
const VERSION = "0a6dd09ee51d82ce";
const FILES = {
  "app.js": "8d87ffdaae65f45718ab3c636f515969db70bd4328d081d15ae5922bdfed81f1",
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
  "data.js": "7ee32a1582ac85563a537ee06068c5fa5669fbe929ae93e1b4c42aa0572ad570",
  "engine.js": "ba5de9ca42e54b09762542aaa1f58e9e4f4230cfb7456d1dc431f7ef3fdf7582",
  "games/abogado-diablo-sa.js": "3abbb56ceeb5be7bc2ac894642d55512af07e8452f1eff1e847779781f1b9d58",
  "games/all-in.js": "1a2785a7af0972c47754a74cea3d5ec2d1b17d2d6efec5173aa3ab238a549f0e",
  "games/bolsa-valores.js": "790588987c6a2da224b7e9943ca01b9b3be6afed13ec61d2de9666f6cb3d0bf8",
  "games/bomba-reglas.js": "f0dda7b9ec63bfdc029bb45541f8a083782bc57f6eb466c704e9c19580e66616",
  "games/cartel-medianoche.js": "f12a8fb7fbf601fcfdf09a62042f202168da287ce90169a539be824e725384c7",
  "games/censo.js": "7b18224d2629244b870459595c51abe6e485bdd9a8c83016dc7e9f8010015568",
  "games/coartada.js": "999d8765d1749b36a0c75b198d6a2781e363c9426ad15f142b1c85917785b249",
  "games/codigo-bunker.js": "66ecb09f9a259e04715c5732b387199e627d6676260805fbbb89c841ed483c06",
  "games/congreso.js": "c333426beacc802fa5f9c0e9d3825f7f0986a9c60a2c6a63aac4b56e4b6e2539",
  "games/contrabando-datos.js": "ccd2e021d9216de992e9fafc34748c9ce5b9fa80482ea0503cb72b7b076b9d14",
  "games/contrabando.js": "e80514f8200887cd2d00c207c14e0a2916e5eb00a399d36b3f6cb4096c8789e0",
  "games/cronicas-paralelas.js": "93322ae76c4a068f7cce658f798d53864c69800edc59d4b81cf5465706322f47",
  "games/decreto.js": "32212aed8aa0c850fa126bec91fdfc9e8c13e08972c22a868e1252f4e65578fe",
  "games/desactivacion-ciegas.js": "a97be95b44d50a187cc30a78d5452d2e61a7a51137ad8ff0a899a373290cb732",
  "games/diccionario-extincion.js": "8aa3503842371976f4cb96f041d5b62786876dd9853476b0cd91b3de2fc120f6",
  "games/doblaje-emergencia.js": "bad5c476b6b6b201ec115767ca9ccc3f2ed9cfcbbc343d1f24553a3ccf577d5a",
  "games/doble-agente.js": "d3964e9869a7f86abbc999b959cffbeeeb09835b0af70ae460f0b797f994b84f",
  "games/efecto-mariposa.js": "5ed59b7c0ad159c120fe717bd9ca2f8938bd3f7e08ef572b8a79a672fadf09db",
  "games/el-oraculo.js": "b92a0f78f1ca11f6a30125db1b9ba94664f857af2b1b070c410fb50964915d1b",
  "games/el-profugo.js": "5c12c5124cefa4f6d49db98434620d9562b299af428481112c3baea366332eca",
  "games/el-relator.js": "52980233f01be855d7d998c93f13b39cf2d535ca8398f7d982528a63a42c2285",
  "games/escena-oculta.js": "832d1af93dff3c3d4ebea071d0f623e5bb187261ca22222f88ba7d6f62fde005",
  "games/expedicion-antartica.js": "6daaa3ab6c20cdf1cc2658ee130a1fb141e780c4f995d41c3694c389c143d47b",
  "games/expediente.js": "b6c1330b614dac00e34e9129844cfd98dcbcf87f204425c00276858bfda18ae2",
  "games/farol-enciclopedico.js": "49fffdb79c819bc32f8911e9333795e481d837068c86d4ae324c0f43f26fec3a",
  "games/futbol-banco.js": "6da217e47f22277686cb1e5e93d82d4ab77a8174ea9fc855f414fd81eeb9735e",
  "games/futbol-formatos.js": "5908c1c539ee46da420e74e5f6fd1ea1afbcaea5252cab773b8f5c564b07d4de",
  "games/futbol-variantes.js": "6697e4e82e22c9880e0cc944e3d12122a49e5d964b9b827ff2265973cea72a06",
  "games/golpe-banco.js": "78f8dd0c5b527792854580af6783f4b839184526905246de5e1df496d5b0903e",
  "games/hilo-rojo.js": "325a2cf92d13bb976853a571b34de8d01598b51b268ec2489516834cb6316184",
  "games/hipotesis.js": "899d5be1ec2fef6d214e83eac97b071a450060c1cbbce00a7fe489b52d6478c5",
  "games/infiltrado-seleccion.js": "ce0da1b61c316ac874a2d548f6db371806ad3b54aaa65652ba0269351d5bd928",
  "games/interruptor.js": "a7712ac662cc0408e0c09e70527a0e4ef44a4bca258b3e30e54eebc9132ee755",
  "games/la-pared.js": "0197edfe3c1e6d50e799f6a5ab2d76ae55d745ce6ec9f2fbb59c4b963c8b5291",
  "games/laberinto-pareto.js": "c6e346b754e25beced50363b2183cd979f9da77c81bef73a4811fb46018d2cb3",
  "games/laboratorio.js": "1736f436d1380cf51868994c36c4cafade9d8ccd4530625b29603b2c1e9e9c96",
  "games/lo-saco-en-3.js": "374c54e85377285ea877b9026f7633f0a0a647972900a9e21a91298a4244be9c",
  "games/margen-error.js": "7012b0b692db0d0761251a3ab2d610f037b6ab7f82e67bb0cfbce0d204d85ec7",
  "games/mercado-pases.js": "03a533fc449daaab192f6b5f125100aacff5ee546f9be8ee7b33c7e2e3a97f36",
  "games/monopolio-favores.js": "759d36c6517bb84cca055b6b2ae58ff8349fa2497f37280d7fe4269b708f781b",
  "games/nuestra-historia.js": "bc13618092163f75604e7cc286449676ccf4d00f1aaa7bdedafa99dbff1ed2d7",
  "games/paciente-cero.js": "bd7cd0e6c9ee4d315c23597843717cd95c30de9b143b92782951499a5f47d7fe",
  "games/pacto-caballeros.js": "d25dc9914f5a988939eb1b8e4e4ec255178c02ffc1f391a17b13e9b6abac72c9",
  "games/partido-arreglado.js": "24c7ed8fa14525f2e92b18cf96cdc24769842dde1e6ad7fa7dc311ed769376ab",
  "games/pizarra-dt.js": "a444f91bb4ad2a2cda44bceab498327eeea14dd0f19014d2d00e331e7540366d",
  "games/poligrafo-social.js": "3d35813a270b75d461fa96de5912a80c48ecfdfd72c0cedb13d75e03fddf9d4f",
  "games/prestado.js": "c69328270ae6c0081cf9214852219edaacf328313b2ec88789db959265db0c75",
  "games/previsible.js": "a0b9b9171f7c2bfc6a75a82a236cdabacfeb2b2700f12c4c4ee804f9e2a0b1ae",
  "games/que-preferis.js": "474b532d0c5532a2cc89d296dcb7f7b6648169344e9aeca7cd8f98756fa18703",
  "games/quien-crack.js": "728185e686ad6de8f9a25667f56ee5a803790ed493ee3fca2bd2c9a6376a5b0c",
  "games/refugio.js": "ac6a6fc3a72711b4639937c8119177c1dd29aad2074d55c722cd0483664a286a",
  "games/rueda-reconocimiento.js": "ef3ec63806aca8d97cb9f29d7eedabf0b86cda58d1d05b60cefb4975f791e7fc",
  "games/sala-espejos.js": "1c150e4f04f5502b13bebd11bebd05d5b0ebb9c425de9dea6d38d35086cf09b1",
  "games/sobreviviente.js": "e510d98d1ec356c2000c61427d41558300be957069d0385e73b20ac96c2d8e1a",
  "games/social-mesa.js": "90a5d66411dcec79e60beda9405f6d8fbc4aba85d84328aff33a882e256136a2",
  "games/social-palabras.js": "9b317199112a2e3aa96b858710e35f7d58e64a1a79a08e642d755d59028e5b29",
  "games/social-roles.js": "cfaa367cc67fe48622ff6834305137eaa139c20c0497d35f5cad0487a8d0c235",
  "games/social-variantes.js": "f13436e154a9dbfcae084593c84b585cb7d636e534be8bd9c79db37105b1a1d8",
  "games/subasta-tiempo.js": "3ef9b28beb7c971827c42977bdb018f528c2032e26e7eb6ec26b64d518eb02ba",
  "games/telepatia.js": "8f819c2412c9ca2d51329c9edb5d4006e15345097169c0f9a3a9b757b77c8b8d",
  "games/titulares-manana.js": "d110cc9abfc33e304fc2a618d4959febc0f8b890e2d391271a9a84e49b9b9c97",
  "games/tribunal-medianoche.js": "a34294634a402c05d489cda36ec11ee9d796ac697f835593562c8fee44992f47",
  "games/trunfo-ciegas.js": "e0197e35e42d1711d5022b560ab246cc0892ce2a59e6bbfb9677a8f6ca885b5e",
  "games/ultimo-vuelo.js": "ec3ba859cb813bd90cd7ab084a3063adbba00a35c23b903e8675d00c936b5081",
  "games/var-cabina.js": "7b00e2882beabba7665d18a2af0a163763971332615b4f81f728f26fbcf54b0b",
  "index.html": "542ab6566b31cd6435b7d2dd171e1955cd345fde92de97532bc69b78b8b21475",
  "kit.js": "8047ca88cea7a36f339fa730ff936697147d3ffe924580ab33dcc7f3d7ab7a87",
  "manifest.webmanifest": "6ebe2318a77e25c454626aa26c192472f5d9fa44f2e28b02780eaab3934470cb",
  "pwa.js": "581a5b601c5fd0652233d5b8eca72bcdcdae0c8fe409688bb3f247c371a16ab8",
  "styles.css": "ee4c906f79ec2ec14a0bdb36cc0a76ac760ec10938bba44e45a710e32e73d0d2"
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
