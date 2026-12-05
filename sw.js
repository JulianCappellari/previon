"use strict";
/* Generado por tools/build-sw.js. */
const VERSION = "77d2270b2027e0e0";
const FILES = {
  "app.js": "2f7aaae10b15a3641c244174a8d55f03bf6f9cb6137b692f9b33857c35d69079",
  "assets/codigo.webp": "2ea64e155286113b64e65723b22a28821132f17a297bd2c39720182351173062",
  "assets/covers/abogado-diablo-sa.webp": "556a265da6f485fe2bad15b205d9531fd28f7b99980962ecaf575c6def4ba95a",
  "assets/covers/all-in.webp": "d471af105457140e9728a6e27fa0c87b4e70e4f729b235cc5a344322a01f6117",
  "assets/covers/archivo-selecciones.webp": "572da59859689b040aa311a99cda9e7cd2f7fe5c94e13caceed6640f135f1166",
  "assets/covers/barco-pirata.webp": "188bd15fd44459abb0a9326141102192b011264182fdca35fb122c790474e9b0",
  "assets/covers/bolsa-valores.webp": "07bf4cc507739a4f44ceda2073c41b0454546d6d5768a1475bf6bfb7fdf1e112",
  "assets/covers/bomba-reglas.webp": "290e07fbb5b58ebd3de9200400fb7538263816970c0eeafcf6d44ffaa659813e",
  "assets/covers/cadena-pinchada.webp": "ded856b0bf70225e82cdec3b693ce18f170e5226d8ab652cb45e81c6f9dbce9a",
  "assets/covers/cartel-medianoche.webp": "0fe1d5fad5ded5baaabbb0f560615ff94723901692c49d575569aa9e568a70ad",
  "assets/covers/censo.webp": "8d3a8f6e3f6718464af32290a1599ed074b8e20f03f8b6931e1f7190444fd4c7",
  "assets/covers/chamuyo-futbol.webp": "364f8c0b41a9c49d183aaa0549e01b643143fe0f5e4ea45735c68906ecd1cc53",
  "assets/covers/coartada.webp": "00ce12a16b9e9e23dfb40811f6329b1eb451250da4a334d7a8ed4c117dffe270",
  "assets/covers/codigo-bunker.webp": "333c6a43cba6feb6d99b0c5b22e28ade1fda6cb45a2deb0f18e43c1d41f90458",
  "assets/covers/conexiones-plantel.webp": "4eae81f86039fbe4ec74862ab01262a61575d0e6768b7709d9ed658188fe5864",
  "assets/covers/congreso.webp": "641c0f2fb99413764a1a84aea58f238032a0f0d6b4f55a58ae03dacccf56f196",
  "assets/covers/contrabando-datos.webp": "ebf9b43debdd0532b555a91434784ae92197d706464e8cca38e028550486b872",
  "assets/covers/contrabando.webp": "bfc56479f648dbf7bdf601dd6dcbb3d1692ad03334eb63e9fe94289a955df712",
  "assets/covers/copa-saber-futbol.webp": "4a44b2b5f859294fe886464992d03eb92344619c051da13a3e211047556db548",
  "assets/covers/cronicas-paralelas.webp": "b633891ab09438ef5eaa553facb0f9403215d5f25b168dca8f2469c159ff0661",
  "assets/covers/decreto.webp": "579e8e3755a972c155ed308ccfb40db33fcc81133c081512e692b1c990968331",
  "assets/covers/desactivacion-ciegas.webp": "57e3d62ff93f88ab9c200464e6690c4c165408ec8316f3890381fb13db2ac9eb",
  "assets/covers/desconfio-yunta.webp": "010a799dc68834c28fe4f21e8e3b9cd9f02af444ab47d917fe4c3fc4bde9157c",
  "assets/covers/diccionario-extincion.webp": "a78c8bca01ff3d8846cb6e5e7c5f29be8a517a7dc80ec781ce9627f221ce6e99",
  "assets/covers/doblaje-emergencia.webp": "b2b5cda3db69e0add769e314dd78adfe5d2bea7b7179980bb689870635d36336",
  "assets/covers/doble-agente.webp": "d4c0e85b9d0c4165d35149a624d428c9d711c26dc89d69a156a5f299c87f5cf8",
  "assets/covers/efecto-mariposa.webp": "bda8e940add7da094a6ced29733eccfc34d2fe9dabd8c71d8ff6beb147f44cf1",
  "assets/covers/el-oraculo.webp": "e9b95ba8d39d705280def3115bad3a15b606d4e18435a1e80b64e02d1f9224dc",
  "assets/covers/el-orden.webp": "2b728052e0839a80f0e90563fa25459241e8be0713544e3fb4936a1303f4538e",
  "assets/covers/el-profugo.webp": "f97609045427ff62b3b7a55858b534366dfbe0fc3726a63f3caf5ba7be2388c6",
  "assets/covers/el-relator.webp": "7b1254185c2cd07ddb75d6e07928876f5e86284adf86576d9114028f7887cf54",
  "assets/covers/ensayo-contrarreloj.webp": "39cd1169ba411ae546eea42c25ac9c573828c18ef14b8bf779af712977a65a37",
  "assets/covers/escena-oculta.webp": "32f7abb4e808170a288c41ed20a070681a686e45f96406dc873aa48d17e9f348",
  "assets/covers/expedicion-antartica.webp": "a9b73dfd1cfeea7dd373572632afabe08269fe5661641b98af5dddb8d73fb196",
  "assets/covers/expediente.webp": "a26d8281024d34e0921f5c975537500425e2ca580ec1c81ae1e28905d28f618c",
  "assets/covers/farol-enciclopedico.webp": "71e92f23241ff57994c000d6b28bec09237646438358e8671d62a57a20dcae27",
  "assets/covers/frente-alto.webp": "f5d0618852d14950c5e9a3cedb35469663f83b2068272e41bbf989313ec4b305",
  "assets/covers/golpe-banco.webp": "9f2e8fa011b4ac77f2cffe06789166620f6b85ef5d5cb9e1487f9b15793511af",
  "assets/covers/hilo-rojo.webp": "553f5df95093420cfed6dbe6a672f1b25d92cf2c9c8682e0fa165c92a9431dbc",
  "assets/covers/hipotesis.webp": "c402c9bfec0b6de072bbc5969007c7742cc040a8e4a4ed86189ffa163c96fa79",
  "assets/covers/ida-y-vuelta.webp": "92fa267435285f931179f483cebf6f1afc54023c8b3d2ce8f0065ae1dbdc942c",
  "assets/covers/infiltrado-seleccion.webp": "242dfad8aa8aff9378c67e49532a5cf65c74d5ba722a008fc776555809d9bb52",
  "assets/covers/interruptor.webp": "3b8350596b18882efb7bc076e48f71a34ddb5eff918ae711edd3f89afd2979cf",
  "assets/covers/la-pared.webp": "4639ee5f8bf2d676391c8ca703da634cc6c8f8c48c9d4618916d71250d386c64",
  "assets/covers/laberinto-pareto.webp": "5141429edaecc3bf72ab050c2065787c688e9aacb45ea5bf737672e413f80263",
  "assets/covers/laboratorio-numeros.webp": "cfbc1f9f6ede711bd8d4746fabb7d112d85c7eb87aff1b1089b67fd77d2146a5",
  "assets/covers/laboratorio.webp": "166e515e6b7188c51d87d4fd03501190a7e6529cc13fa3b7dc01d9be2b69962d",
  "assets/covers/lo-saco-en-3.webp": "39ed395d811cdb7a023f0e80a8e13fb82e8dc1e12dff97a00c6bc61056394b28",
  "assets/covers/mano-a-mano-futbol.webp": "fe4fdd1203ac0a9b277c7d38399e5043c4b3bdfb4955ee54cbddbc07a2ac6843",
  "assets/covers/mapa-futbolero.webp": "80c70ff524950f5bbd188b689e6f9012f7bf354a4354731bcf69899c326210e2",
  "assets/covers/margen-error.webp": "ff502a752997320c613f0caddb6dbc628e256d21fb2a3da16c98c987562de8e1",
  "assets/covers/mayor-menor-escalada.webp": "bd4430e3a4e0bc0b9f76c0896a02e2434b4a0fe16f651d9e7ced5c9cb387bfcb",
  "assets/covers/mazo-leyes.webp": "9a28d5b8bfceef1aecd3188dca02ae1f90fc167bad21185784e1bab0478be565",
  "assets/covers/mercado-pases.webp": "7e7e607e6ff95f6207b2ce55e6bb3acee47c3c036b9cf405d0d170f0bc0d1305",
  "assets/covers/mesa-senala.webp": "533858ce1a5b4b1418e078ac97afe7551687af79cf69accd9f7759f5b7b09ae4",
  "assets/covers/minoria-ruidosa.webp": "79d3149da20edf0892063d026e2cc5128b875503f5e86b48914affdd16c268a0",
  "assets/covers/monopolio-favores.webp": "e679d823d021826ae782858bc4bc0954f0f8406a14306e73c99ba1a492c13b09",
  "assets/covers/ni-tan-raro.webp": "57a1366bb6aa884546d58f5a6078acba679b66b5631cbeed396313acd3e61627",
  "assets/covers/nuestra-historia.webp": "6b46729b44296c9a9949814182ee50b5626cc1c33bb1508681a395841b70e674",
  "assets/covers/once-raro.webp": "e347139751522865f0fc0e6266e09455eeb7e08f0550f10c91f7a0d182d6aab0",
  "assets/covers/paciente-cero.webp": "8b8e688d75ce227e7d7a9791dd57ee6330cc35212357cc0d151061c8d50dd408",
  "assets/covers/pacto-caballeros.webp": "ed22a39de6847e248890a658f6af4e3e71761821bcf6e1338be5c8ad6aa725ce",
  "assets/covers/partido-arreglado.webp": "27a7d820750767250f4f9d8f5ead80160c7fd5492292c969202fea6ddb470725",
  "assets/covers/picadito-mental.webp": "3709f84cd974616cbcc2f70545b099caa01589dabfc1cb01e5796e9f7fadcbb6",
  "assets/covers/pista-que-separa.webp": "0afc3434528ff5b9839b83e0457e92f8af19c0b9aae63d551915091bf9c0f8c2",
  "assets/covers/pizarra-dt.webp": "17f83ddb5ec5097bb50454bf4057e872ddcd5d6f9a804db8c3ce9c45645c700e",
  "assets/covers/poligrafo-social.webp": "153641419382ff5f602ef017e697e5d1f6330dced3bf50fc7c35863c9f68bbf8",
  "assets/covers/pong-poderes.webp": "caba1909e31f36ca4064018cb1f3080d17532117292e9fa9537108cf176e6ca6",
  "assets/covers/prestado.webp": "afae08ab1c251442be6891b838d77037ffc86a511a127b02f990d610600c2ac5",
  "assets/covers/previsible.webp": "52d1ab27d12de864fe08a4eee9569e58c6b184d6ef1c222d94e1e6e80b4b3d94",
  "assets/covers/prode-banda.webp": "d962eab7dfac1e1461c5ce5f3cec1f6df72e649295d187ef6efcd1fccbdd1808",
  "assets/covers/pueblo-fantasmas.webp": "0bbd21e7cc34ff17398bc593a80ea0fb6dcc996f03d61c792efa97f64fa131b5",
  "assets/covers/que-preferis.webp": "827137279e82ba3c0f813655666a9bb2a699c9ede65d2270ddfb80f15ceb81ec",
  "assets/covers/quien-crack.webp": "384ebb0d631bc3e100c241a3210a4322cb528311acbf226b0ee6a21665b34eae",
  "assets/covers/rebobina-fallo.webp": "5da1410733959996333d7745a5d2d718d39e0d7ec3c449e3ab92ae8d1688ccc2",
  "assets/covers/refugio.webp": "3e85681c386299f2d84a3d7d2450b1872b424c610e9658c6a98e70c6edc1a438",
  "assets/covers/retos-negociados.webp": "fecb3491950f91f9037685c0949aaac02b7ba5cc5c9384d23e492446fb87c00d",
  "assets/covers/rueda-reconocimiento.webp": "49917ab52eabc4b013d2bda08a46c0325083d1c4eb3ec87bc0a44d61e8e8d11b",
  "assets/covers/sala-espejos.webp": "098253aada63e4aa4e2df668bc4f076e8a8bca4c8f905842439e9a7529fd25e3",
  "assets/covers/sala-video.webp": "f1d3bfebfcd768190e4e32588b259aa07fd8a08f0e8826bf689040d11139ddd4",
  "assets/covers/silaba-trampa.webp": "fa3db22158097c90e776fb3bb2109950ababe49c122eeabeb75671eb70480774",
  "assets/covers/sobreviviente.webp": "5ae1fc513e5429e899a6287410b64c67391250970640d9536c51e82e85291ba9",
  "assets/covers/subasta-tiempo.webp": "ff7ad3d8aeaf97bdad7c257a64df6484ed55d97f416a3398358f0ca888ce3a8a",
  "assets/covers/tabla-cuadro.webp": "ecac621ff75fb909c9ad7150c2c8c58783ca030166cdae2130314a07436ccbe5",
  "assets/covers/tabu-armado.webp": "59e5041f7b1fbb3fade86069f57c1882d83e47d33f4e2487f35a4a687b228c72",
  "assets/covers/telepatia.webp": "32108946e34fd9988187cfdc99af0838cbc45a3969688b69cb05c133694d83ed",
  "assets/covers/titulares-manana.webp": "b5b5efca3a2b7b061d6daaa8e2e1a26c9890f61a2b80f60cb2222616d57277f6",
  "assets/covers/tribunal-medianoche.webp": "a36e44f0bafae423b718d8dd34d1843fc474ac0aab7f427990714c29ec4d4547",
  "assets/covers/tribunas-gemelas.webp": "aa219582bac35ef93023cccc7d9f8d9a7543b36888e81c2841fd59828c6bff1f",
  "assets/covers/trunfo-ciegas.webp": "57623ea0798b99b8bfa5124acf18db5531946ccd8e11bf2e9a33067e686d795b",
  "assets/covers/ultimo-vuelo.webp": "6db9561daf0fcd2e849b9c640499809318d107ac23eeb79ffcc6c9be16bd56dc",
  "assets/covers/un-caso-alcanza.webp": "de88716e6275e4e5940f5c2730428316acb8dc72531788a93fbcb0567e02da04",
  "assets/covers/var-cabina.webp": "34ec40e5fb862b7e51d6eccc7e73955e9e3469ae925ee4dedffdb5edcea1cbd3",
  "assets/covers/voz-cambiada.webp": "e7532dd9714574fcd7dff6611ff776394f488281a99719ef5a65ac39b46594a8",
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
  "kit.js": "28aa2229a94b8d972c534b5d7664ce10d5e87f0a479ec720072099af31374fba",
  "manifest.webmanifest": "6ebe2318a77e25c454626aa26c192472f5d9fa44f2e28b02780eaab3934470cb",
  "pwa.js": "581a5b601c5fd0652233d5b8eca72bcdcdae0c8fe409688bb3f247c371a16ab8",
  "styles.css": "793fe756d0037fab7b8d36db34839586bae200596bff1c0d61691f18bff8844a"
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
