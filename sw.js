"use strict";
/* Generado por tools/build-sw.js. */
const VERSION = "13e1c3be69e5b093";
const FILES = {
  "app.js": "454a9b173fc5db87ddf22091d8b4b7827ffbc774593d6b174bbfe110c6990ed9",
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
  "assets/covers/reparto-emergencia.webp": "e2bf24efe6c5def183089e6c0c8bbc8191f522ed45d16136404ea4786222b6a4",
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
  "assets/favicon.png": "48f33677f45bf429c40d435f06a8bfb9779fcf9e09a3259ec7f25c4fd2bb3cff",
  "assets/futbol.webp": "41e64cf5a040922668061885b7d5ae1b95859c4ea87370a7f59a4e66bb1e12ad",
  "assets/icons/apple-touch-icon.png": "b6211ecc068751d76c64f89b5d5cc13ea41343520c0332ec5a46c4d402e7361f",
  "assets/icons/icon-192.png": "58e541c9c646e18513f3413e5b2cdc4b07677cc86a3dc1f85f46c65a2182af9b",
  "assets/icons/icon-512.png": "73ebe1906ef8d0c2f702e6e6bd2b3d729c35986ad1614ef0237a2a81e9d77b2b",
  "assets/icons/maskable-512.png": "5df71b71ee2ac5ca076a5b60412d5d9012fdcac292cfff80f1ecbb113ffa8000",
  "assets/lectura.webp": "a3fb2b8bf2c6dcb4d8f867940ca2ac622cc5e6e3918306788320137d33f49e61",
  "assets/og-image.png": "df717cf5625461e790b9858e30569fd654ff66d688b3e508a5fbe10df8832ff1",
  "assets/pacto.webp": "39ff4953642bf79e3880023e95280a3021b05f93ef7bc0dbf15574a13faacba7",
  "assets/previon.webp": "4560cfcc0330e9fe9f6e46958b564a10638b4e3bbd8d2f3fa7fad3b688c72af9",
  "assets/subasta.webp": "4abc0ceeea946861092bf37a02e2868aaa984af36600ae3f4460ee1328a1ddf8",
  "data.js": "f1e0efb2b481da84c39c1277f9a40c2c6c559bcebdf1c72935d3c1e990717949",
  "engine.js": "0fe6c452072a3caca2cd56905141085354fb276f9069182a4b67a785907692ab",
  "games/abogado-diablo-sa.js": "e1f987cb14983af984de818df63f688a754e95b9edf44738f7dc621e60c891fb",
  "games/all-in.js": "60ea3cc5d593408375ad8d13c7df9dc898501bcba4f9491df2bd80fffadf4e61",
  "games/bolsa-valores.js": "73171e5c6834ae85706419140c0d0383930be811923645cf658370934a3f314d",
  "games/bomba-reglas.js": "431363915e4abb5358d610e3b4d4da2af2f644f11c4433c28aca156a2a4a557d",
  "games/calculo-numerico.js": "3331479b4747dc66dde9a28a1e717296e69082f9d6061558c83d7b44eb407d69",
  "games/cartel-medianoche.js": "c609c230921ce31ff5d049be5914387c42fb56162ac2b9972b88508b7086c13c",
  "games/censo.js": "f4cb26af4606939a568b42c2d1f010f91c5790e2d478804f1311b28780c37e59",
  "games/coartada-casos.js": "92c49498e5916a4a540231272fe05e9df39d7eb2a3b5476b4d1144c445834b1a",
  "games/coartada.js": "ca5da9a2a7f40676d08eb6cb507cc288103c081196f0d7055db520d12e00f6aa",
  "games/codigo-bunker.js": "52854810a71a2b2e62e2cafa7b7d93f3bdde97281c2645f373f70eeba43ee057",
  "games/congreso.js": "c4894406faa38e0c86f4383b754744bce401fed7e0f31dd00c61f7d2023f0b23",
  "games/consignas-mesa.js": "5fa55c5dfbb8559e630973c7cd46035ec08ba737881c310319e0a3f907dfb060",
  "games/contrabando-datos.js": "d67f5bc59ee609cc53078b6de067f370b2d4d0468f4d3136faae2b5c11951b3a",
  "games/contrabando.js": "40c1c9ca6a56fae972e7779c11c65525540ae578a6eb15f3544181d1ebd9f6c0",
  "games/cronicas-paralelas.js": "5cf3d5049048e0156d7456135c144c4e6a583b56cc0148c9ceed38ec2b02a14a",
  "games/decreto.js": "e940b52387fbcce8cfda0abb5c79804258fd1488057e382c1cda46339e904752",
  "games/desactivacion-ciegas.js": "de5c938980e78219ad23a293877f4540b7737948437e574c886d435a9edce136",
  "games/diccionario-extincion.js": "d3ebe0e04eb6c6d46c16e6b5b67f8d40a1316a1708f857f3543187fa8461f502",
  "games/doblaje-emergencia.js": "66e917f8e264edcaee675108eba9ad73152e3409048e895677a2e3a2d127db04",
  "games/doble-agente.js": "ecf3672cdf5615ed705022691e3e4d2d50334b24ee4e8ee8024cdb22eff23c9f",
  "games/duracion.js": "db2f26a014129ce82c08f06bd6ac006ec6571098b3b32d8cef80d8a29fc0f003",
  "games/efecto-mariposa.js": "52b848d37e86148f787a66529e6988005cdd4f2067733160114fe3dfdaa5e594",
  "games/el-oraculo.js": "0108bfc25d5b7970a86d8ee5af863a7b36472984683c6f90817032c409294818",
  "games/el-profugo.js": "75d252831aa3e886616dea9f66034836a2605de753d2c90e80dddfe4f4ef2167",
  "games/el-relator.js": "55e827b185e63066d3197e4b60300630b5e5e13fe070ba0fc300f0ef89552eed",
  "games/ensayo-contrarreloj.js": "4de6dd9463dbdd5c362655f5382b643d0f819fe596a41c71d24d3705f00d05e1",
  "games/escena-oculta.js": "082cdac66dc52f0daa3326e6d0d0644e23573480f8b4c4df27c807ae36ff754e",
  "games/expedicion-antartica.js": "d633abe77621ed5b37ad2963d23413418fbcb05fa59dc0a1d7e44fcf070522b3",
  "games/expediente.js": "fbe4fd7940771be1d50f89f2464bc8baf6b653b49d4f37a63285b031db94a75f",
  "games/farol-enciclopedico.js": "c1d993584f738a3c0e625b6eace6eac2f8e3326d717f59b11b647cebd1d8062c",
  "games/futbol-banco.js": "89e732499c9b4d5973b5369ff1feccf95da039361085e598c23828dd44fff64d",
  "games/futbol-fabrica.js": "7799dccb299569d80c9c1882f3a2690f15542a440dfdd4611d9aaef40f0b072d",
  "games/futbol-formatos.js": "e9f48b0680606731ebb0e590cce1c66abdf74e1786f409b8aa25b4906cd24b2a",
  "games/futbol-grafo.js": "14970245390ea0ad989d33efe60453183035089c8cd3c667c8e8302af607ee5b",
  "games/futbol-inferencias.js": "b1413a30b0e99945116e212e22aaa642b96bee9d093b842691dce26e211e2f42",
  "games/futbol-variantes.js": "e1f5e6e12657b3c97e6e95faba0adb04489576861fd6ef0196dbebfab19bc176",
  "games/golpe-banco.js": "602475f71b1666c7f573fe7169dcedeaa110176c249bb27138744fb979838299",
  "games/grafo-planificacion.js": "c1d71d865d69e3fa8c919654c3b7b36b530511dce549361282377d2db8087c18",
  "games/grafo-reparto.js": "ab6b46d0e56c31a4df34611481f0a0666430c0a7e5f2247511317e8977713a9c",
  "games/grafos.js": "bf73b090806a9ea58a36e39ed6fe5c974ad27d7984e3cff7f52532d0b7db07db",
  "games/hilo-rojo.js": "dda0fa939cbd8a1c0a05af40a2873cb94360a49c470234e4b3a19c89dcc5c41c",
  "games/hipotesis.js": "abc6c4ff3c20ba8cc334ac71699de4ccd90acf262d760a4a90b35261a97ae0da",
  "games/infiltrado-seleccion.js": "2c1f30fa8263d4d6f036a9e4a405dec11454ccee6fc0c4b61c212042a8cf4485",
  "games/interruptor.js": "70a2bf0038646ae1c4e9efe327d0bb91e490d2a16bad4775b342ad676e44a664",
  "games/la-pared.js": "d3859824128176f15ced0b4d9f646ac27759557a9430d39aa2881960a17cd558",
  "games/laberinto-pareto.js": "1e021ae6b9e75395916575a224a7fa543d975865a56eef4181c6c84b137e1485",
  "games/laboratorio.js": "960e9ffcb1eef287e0bddd7176abdf58ca14cfd401471f5b7425e160dbb06b91",
  "games/lo-saco-en-3.js": "85d41f90124d4cf70b8a0fb2b936c6496528d5a0de0e0a766b7efff8efa1da16",
  "games/margen-error.js": "372b7927ffc10c1dca957ae0b85a231d33d005fa2cd0de1955f0d1e9c9a24043",
  "games/mercado-pases.js": "9ef548cf3d38745f337b34554d497cc37d0840dd293967ef4c657d4884ec15e8",
  "games/monopolio-favores.js": "e561492fa64f2ffa95f9b8a08110cddaee0a2d423a1ab912de910fbfc3addb42",
  "games/nuestra-historia.js": "4015b4c2428707565349de8b48d45dcd84b346be33519939f2d2593088d2ea49",
  "games/paciente-cero.js": "bec1c800fe57cd6284cccfd14097f6fa012c222e7562dadfc4926164ab152034",
  "games/pacto-caballeros.js": "7fb0db6847f5ca6715d30e0f197b30de97196a2474a0399419b780e4d9ad0bab",
  "games/partido-arreglado.js": "524331b3e14fdf5a752deabe026bb86f8038e9b453e5b12dd7f5fec1c114985e",
  "games/pizarra-dt.js": "865b9e88741e378749bb8a6d147792db4c789ce175721c05ab90aec348a9d05d",
  "games/planificador-copa.js": "30674141a0d5d504633e6c64f497dd2183f0fda93a8290414a8fc6de2410ab40",
  "games/poligrafo-social.js": "96d0fa832ee2a9f49222c18cbe0cbca217273799bb39a7681490467dea3be5ce",
  "games/prestado.js": "2ba551ab0477d519f26a2352662d61db2aa8ee374c83b7b6ebb30b10193b5957",
  "games/previsible.js": "9f749adf0232c62cc83a79a4be59cf7e36e041e28e2cd71d1f210d51eac98a6a",
  "games/que-preferis.js": "5b05691f7c1cee81c538cd7e722fa9404663b74dc295abbb09b52ab0c7e74689",
  "games/quien-crack.js": "8236939a0981ff1b3d90e481eb15ac2304253302fad78907c55d38b09ef0320d",
  "games/recomendador.js": "94e5651f5eefe9247fc76ebdd0e797c5f546e7f61f7bd070c7441f29c2d4edea",
  "games/refugio.js": "4313bc502da15fad3c9bf3b9e2ebe7e97e39eb91e9f3bf9652f27cda83030102",
  "games/reparto-emergencia.js": "6325cfe758063381c55b42fc9876c02841b5854da3e03b3963cc92f395b986c8",
  "games/rueda-reconocimiento.js": "16582ae74956cfb451209a27dae0982272eccc5912a0ac715b251c68459105f9",
  "games/sala-espejos.js": "242f357cb2ecd9fd0954604728465b8aca36ca50555fbe3cb768d6ef16149ba4",
  "games/sobreviviente.js": "981d73be9da147b7362d035029f900e2ef8435d62bcd05c5ca852730defd0b79",
  "games/social-mesa.js": "bbf5e3afb2b6d710a89fcb80d3fc1d79739651a1a2500336c8a51b30fa2ed058",
  "games/social-palabras.js": "84a940c15be49f80c38836a0b7a9de87905674a648a6ffb9253526b56e81ab0a",
  "games/social-roles.js": "128d0811427f921b6b99566a0f318e3a509c550c473c2a62d3007592c3669fcc",
  "games/social-variantes.js": "ef5aca2db9ad141e2e802a9e7bbea63de64e0257b6d2807afe16639555ef59b2",
  "games/subasta-tiempo.js": "5a0c3ead16745658b4d8a673f4a67f497bb53f458cb973ca73f3e62287f792e1",
  "games/telepatia.js": "8f58979ba83594c019421cba3c8b302e9cac3776736747878adbdb777b35bca5",
  "games/titulares-manana.js": "6453372e27d23aef90392190dbead40cb652183915a9a7d8c1e91e2efa2dc4af",
  "games/tribunal-medianoche.js": "75757aedae1d72ae1b944cd69e20a91267d13d57ff86e1a07ca7cf20d098b130",
  "games/trunfo-ciegas.js": "b0474223b447bbeb9b1d6734a67e50137e50639b388d15a3245d9a8a4b1cea5d",
  "games/ultimo-vuelo.js": "b5e9b711ffdf0d1ba3499939d8cd131a0817719af93602ef3ca819e97d53e4f2",
  "games/var-cabina.js": "3f8fc7c9c271ac0fd86c321d37a35332ba000d0634504184d01db78bd4065772",
  "index.html": "80e7de505454c8d17d30cf1aeb09337b979e2bf1f62665b174847fe5922740c8",
  "kit.js": "9544980403988b067208b3569818c5df1f2683f5f99be3bc81aba918488462cb",
  "manifest.webmanifest": "6ebe2318a77e25c454626aa26c192472f5d9fa44f2e28b02780eaab3934470cb",
  "pwa.js": "581a5b601c5fd0652233d5b8eca72bcdcdae0c8fe409688bb3f247c371a16ab8",
  "room-ui.js": "3533d448aa8ab9e80426999fb6eee4c9d3db444fd79a84a91d219eead1291573",
  "room.js": "1785c39957df364ac3778c4060b5c029cc9b01cf2c878424ffae1c1ff6a7774e",
  "styles.css": "7c1a068f97a852b9869a61a974ded49effbff9e12b17aa0a96766257fb00e131",
  "vendor/peerjs.min.js": "7604d8c31bec4f134b0d15c2d80b1d095ea18af005354f439f14291fcd7b4168",
  "vendor/qrcode.js": "79ec86f82856005b1c887905cfccfcfbec3821ca61c7fd5a952faa5f778f791c"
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
