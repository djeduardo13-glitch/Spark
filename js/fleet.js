/* =========================================================================
   SPARK DOC HUB — PARCO SPARK-UC / ANAGRAFICA
   -------------------------------------------------------------------------
   Un record per ogni SPARK-UC venduto. Fonti:
   - schede di collaudo su SharePoint (Spark > 1. Main > 3. Venduti), lette il 26/11/2026;
   - "RELAZIONE SPARK.xlsx" (13/10/2026) per supporto ed elementi aggiuntivi
     quando la scheda di collaudo non li riporta.
   La cartella di manutenzione è sempre quella dell'SN SPARK-UC. I dati servono a:
   - mostrare le cartelle S/N con la scheda anagrafica (index.html);
   - precompilare il modulo di manutenzione (manutenzione-form.html?sn=...).
   Per aggiungere uno SPARK basta aggiungere un oggetto a SPARK_FLEET.
   Campi base: sn, cliente, paese, fs, supporto {tipo, sn}, barellini [{tipo, sn}],
   powerPack, bCharger, fw, extra [codici elementi aggiuntivi].
   Facoltativi: clienteRelazione, note, parametri {...}.
   parametri = valori della scheda di collaudo, con le stesse chiavi del modulo
   (param-<chiave>-prima). Non sono mostrati nella scheda S/N: servono a
   precompilare la colonna "Prima" di una nuova manutenzione quando per
   quell'SN non c'è ancora una manutenzione salvata su questo dispositivo.
   ========================================================================= */

/* Menu a tendina del modulo (Foglio2) */
const TIPI_SUPPORTO = ["EDEN04-SPARK", "EDEN-BS8 070", "OPTIMUS-XP 067", "SIDESLIDE-SPARK"];
const TIPI_BARELLINO = ["STR001", "STR002_001"];

const SPARK_FLEET = [
  {
    sn: "34469",
    cliente: "Samu061 (Ibiza)",
    paese: "Spagna",
    fs: "34466",
    supporto: null,
    barellini: [{"tipo": "STR002", "sn": "30928"}],
    powerPack: "34502",
    bCharger: "34386",
    fw: "",
    extra: [],
    parametri: {"maxspeed": "3100", "maxspeedmtheadup": "3000", "maxspeedmtheaddwn": "3000", "maxspeedmtfeetup": "3000", "maxspeedmtfeetdwn": "3000", "startstepplanedwn": "15", "stopstepplanedwn": "10", "startstepplaneup": "100", "stopstepplaneup": "80", "heavyloadspeed": "2300", "heavyloadpress": "80", "actverworkpos": "2.0", "actveridlepos": "6.9", "acthorworkpos": "8.9", "acthoridlepos": "5.1", "laserposref": "1200", "laserunloaddelta": "30", "horizzallingwindow": "160", "horizzallingcentro": "1300", "unlinkanglediffmax": "5.0", "powrofftime": "3600", "freeworkpressthr": "30", "legpositionsensmodel": "0", "uloadinclinationoffset": "-2.0", "mininclianitionimuerr": "2.0", "actuatormovingtime": "0.10", "switchrealeasetime": "0.50", "swrelalarmenable": "1", "weightoffset": "37.95", "weightgain": "0.41", "systemserialnumber": "34469", "loadtotalcycles": "0", "unloadtotalcycles": "0"}
  },
  {
    sn: "34470",
    cliente: "Samu061 (Menorca)",
    paese: "Spagna",
    fs: "34465",
    supporto: null,
    barellini: [{"tipo": "STR002", "sn": "30795"}],
    powerPack: "34503",
    bCharger: "34387",
    fw: "7.9 (rostro 3.0)",
    extra: [],
    parametri: {"fw": "7.9", "maxspeed": "3100", "maxspeedmtheadup": "3000", "maxspeedmtheaddwn": "3000", "maxspeedmtfeetup": "3000", "maxspeedmtfeetdwn": "3000", "startstepplanedwn": "15", "stopstepplanedwn": "10", "startstepplaneup": "100", "stopstepplaneup": "80", "heavyloadspeed": "2300", "heavyloadpress": "80", "actverworkpos": "5.4", "actveridlepos": "4.5", "acthorworkpos": "8.9", "acthoridlepos": "5.1", "laserposref": "1250", "laserunloaddelta": "30", "horizzallingwindow": "160", "horizzallingcentro": "1300", "unlinkanglediffmax": "10.0", "powrofftime": "3600", "freeworkpressthr": "30", "legpositionsensmodel": "0", "uloadinclinationoffset": "-3.5", "mininclianitionimuerr": "2.0", "actuatormovingtime": "0.10", "switchrealeasetime": "0.50", "swrelalarmenable": "1", "weightoffset": "33.45", "weightgain": "0.39", "systemserialnumber": "34470", "loadtotalcycles": "0", "unloadtotalcycles": "0"}
  },
  {
    sn: "34471",
    cliente: "Samu061 (Mallorca)",
    paese: "Spagna",
    fs: "34468",
    supporto: {"tipo": "OPTIMUS-XP 067", "sn": "47240"},
    barellini: [{"tipo": "STR002", "sn": ""}],
    powerPack: "45816",
    bCharger: "",
    fw: "7.9",
    extra: [],
    note: "Indicato come 'Spagna 1'. FS scritto in modo poco leggibile sul foglio FS: preso 34468 dal modulo matricole.",
    parametri: {"fw": "7.9", "maxspeed": "3100", "maxspeedmtheadup": "3000", "maxspeedmtheaddwn": "3000", "maxspeedmtfeetup": "3000", "maxspeedmtfeetdwn": "3000", "startstepplanedwn": "15", "stopstepplanedwn": "10", "startstepplaneup": "100", "stopstepplaneup": "80", "heavyloadspeed": "1500", "heavyloadpress": "70", "actverworkpos": "8.9", "actveridlepos": "7.5", "acthorworkpos": "10.4", "acthoridlepos": "5.3", "laserposref": "1300", "laserunloaddelta": "30", "horizzallingwindow": "100", "horizzallingcentro": "1350", "unlinkanglediffmax": "10", "powrofftime": "3600", "freeworkpressthr": "30", "uloadinclinationoffset": "-3", "mininclianitionimuerr": "0.5", "actuatormovingtime": "0.30", "switchrealeasetime": "0.50", "swrelalarmenable": "1", "weightoffset": "35.10", "weightgain": "0.45", "loadtotalcycles": "0", "unloadtotalcycles": "0"}
  },
  {
    sn: "34472",
    cliente: "Samu061",
    paese: "Spagna",
    fs: "42621",
    supporto: {"tipo": "OPTIMUS-XP 067", "sn": "47241"},
    barellini: [],
    powerPack: "45817",
    bCharger: "",
    fw: "7.9",
    extra: [],
    note: "Indicato come 'Spagna 2'. FS da verificare: modulo matricole 42621, foglio collaudo FS 34468.",
    parametri: {"fw": "7.9", "maxspeed": "3100", "maxspeedmtheadup": "3000", "maxspeedmtheaddwn": "3000", "maxspeedmtfeetup": "3000", "maxspeedmtfeetdwn": "3000", "startstepplanedwn": "15", "stopstepplanedwn": "10", "startstepplaneup": "100", "stopstepplaneup": "80", "heavyloadspeed": "1500", "heavyloadpress": "70", "actverworkpos": "9.9", "actveridlepos": "8.6", "acthorworkpos": "10.4", "acthoridlepos": "4.5", "laserposref": "1200", "laserunloaddelta": "30", "horizzallingwindow": "150", "horizzallingcentro": "1500", "unlinkanglediffmax": "10", "powrofftime": "3600", "freeworkpressthr": "30", "uloadinclinationoffset": "-3", "mininclianitionimuerr": "0.5", "actuatormovingtime": "0.50", "switchrealeasetime": "0.50", "swrelalarmenable": "1", "weightoffset": "34.4", "weightgain": "0.36", "loadtotalcycles": "0", "unloadtotalcycles": "0"}
  },
  {
    sn: "34473",
    cliente: "Samu061 (Mallorca)",
    paese: "Spagna",
    fs: "42622",
    supporto: {"tipo": "OPTIMUS-XP 067", "sn": "47242"},
    barellini: [],
    powerPack: "47435",
    bCharger: "",
    fw: "7.9",
    extra: [],
    note: "Indicato come 'Spagna 3'.",
    parametri: {"fw": "7.9", "maxspeed": "3100", "maxspeedmtheadup": "3000", "maxspeedmtheaddwn": "3000", "maxspeedmtfeetup": "3000", "maxspeedmtfeetdwn": "3000", "startstepplanedwn": "15", "stopstepplanedwn": "10", "startstepplaneup": "100", "stopstepplaneup": "80", "heavyloadspeed": "1500", "heavyloadpress": "70", "actverworkpos": "10.1", "actveridlepos": "8.8", "acthorworkpos": "10.4", "acthoridlepos": "5.9", "laserunloaddelta": "30", "horizzallingwindow": "140", "horizzallingcentro": "1400", "unlinkanglediffmax": "10", "powrofftime": "3600", "freeworkpressthr": "20", "uloadinclinationoffset": "-3", "mininclianitionimuerr": "0.5", "actuatormovingtime": "0.50", "switchrealeasetime": "0.50", "swrelalarmenable": "1", "loadtotalcycles": "0", "unloadtotalcycles": "0"}
  },
  {
    sn: "42495",
    cliente: "Eurodisney",
    paese: "Francia",
    clienteRelazione: "DISNEY",
    fs: "62497",
    supporto: {"tipo": "SIDESLIDE-SPARK", "sn": "61306"},
    barellini: [{"tipo": "STR001", "sn": "62496"}, {"tipo": "STR002", "sn": "61307"}],
    powerPack: "53583",
    bCharger: "62412",
    fw: "7.9",
    extra: ["TAB723", "IV-P-DX654-S"],
    parametri: {"fw": "7.9", "maxspeed": "3100", "maxspeedmtheadup": "3000", "maxspeedmtheaddwn": "3000", "maxspeedmtfeetup": "3000", "maxspeedmtfeetdwn": "3000", "startstepplanedwn": "6", "stopstepplanedwn": "8", "startstepplaneup": "50", "stopstepplaneup": "80", "heavyloadspeed": "1500", "heavyloadpress": "70", "actverworkpos": "9.4", "actveridlepos": "8.4", "acthorworkpos": "10.4", "acthoridlepos": "4.5", "laserposref": "1330", "laserunloaddelta": "40", "horizzallingwindow": "250", "horizzallingcentro": "1440", "unlinkanglediffmax": "10", "powrofftime": "3600", "freeworkpressthr": "30", "legpositionsensmodel": "0", "uloadinclinationoffset": "-3", "mininclianitionimuerr": "0.5", "actuatormovingtime": "0.50", "switchrealeasetime": "0.50", "swrelalarmenable": "1", "weightoffset": "27.00", "weightgain": "0.47", "systemserialnumber": "42495", "loadtotalcycles": "0", "unloadtotalcycles": "0"}
  },
  {
    sn: "45257",
    cliente: "Asimex",
    paese: "Belgio",
    fs: "",
    supporto: null,
    barellini: [],
    powerPack: "",
    bCharger: "",
    fw: "",
    extra: [],
    note: "Scheda di collaudo non presente nella cartella SharePoint."
  },
  {
    sn: "5104",
    cliente: "Ambu Dubois",
    paese: "Francia",
    clienteRelazione: "AMBULANCES DUBOIS AGEZ",
    fs: "22 26063",
    supporto: {"tipo": "EDEN-BS8 070", "sn": "59586"},
    barellini: [],
    powerPack: "9584",
    bCharger: "",
    fw: "7.9",
    extra: [],
    note: "Scheda di ripristino ('Ripristino 100% Urgence').",
    parametri: {"fw": "7.9", "maxspeed": "3100", "maxspeedmtheadup": "3000", "maxspeedmtheaddwn": "3000", "maxspeedmtfeetup": "3000", "maxspeedmtfeetdwn": "3000", "startstepplanedwn": "15", "stopstepplanedwn": "10", "startstepplaneup": "100", "stopstepplaneup": "80", "heavyloadspeed": "1500", "heavyloadpress": "70", "actverworkpos": "6.2", "actveridlepos": "6.9", "acthorworkpos": "10", "acthoridlepos": "4.6", "laserposref": "1290", "laserunloaddelta": "50", "horizzallingwindow": "250", "horizzallingcentro": "1440", "unlinkanglediffmax": "10", "powrofftime": "3600", "freeworkpressthr": "30", "legpositionsensmodel": "0", "uloadinclinationoffset": "-3", "mininclianitionimuerr": "0.5", "actuatormovingtime": "0.50", "switchrealeasetime": "0.50", "swrelalarmenable": "1", "weightoffset": "32.1", "weightgain": "0.4", "loadtotalcycles": "3573", "unloadtotalcycles": "4173"}
  },
  {
    sn: "56808",
    cliente: "Ourson Bleu",
    paese: "Francia",
    fs: "56811",
    supporto: {"tipo": "EDEN-BS8 070", "sn": "55283"},
    barellini: [{"tipo": "STR001", "sn": "56813"}],
    powerPack: "55340 + 55341",
    bCharger: "56693",
    fw: "7.9",
    extra: ["TAB723", "IV-P-DX654"],
    note: "Indicato come 'FR 2'. Due Power-Pack (55340 e 55341). STR001: 56813 (foglio STR e relazione parco); il modulo matricole riporta 56812 (scambio con 56809, da verificare).",
    parametri: {"fw": "7.9", "maxspeed": "3100", "maxspeedmtheadup": "3000", "maxspeedmtheaddwn": "3000", "maxspeedmtfeetup": "3000", "maxspeedmtfeetdwn": "3000", "startstepplanedwn": "15", "stopstepplanedwn": "10", "startstepplaneup": "100", "stopstepplaneup": "80", "heavyloadspeed": "1500", "heavyloadpress": "70", "actverworkpos": "6.6", "actveridlepos": "5.6", "acthorworkpos": "10.4", "acthoridlepos": "4.5", "laserunloaddelta": "40", "horizzallingwindow": "140", "horizzallingcentro": "1360", "unlinkanglediffmax": "10.0", "powrofftime": "3600", "freeworkpressthr": "30", "legpositionsensmodel": "0", "uloadinclinationoffset": "-3", "mininclianitionimuerr": "0.5", "actuatormovingtime": "0.50", "switchrealeasetime": "0.50", "swrelalarmenable": "1", "weightoffset": "28.30", "weightgain": "0.45", "systemserialnumber": "56808", "loadtotalcycles": "0", "unloadtotalcycles": "0"}
  },
  {
    sn: "56809",
    cliente: "Ourson Bleu",
    paese: "Francia",
    fs: "56810",
    supporto: {"tipo": "EDEN-BS8 070", "sn": "55282"},
    barellini: [{"tipo": "STR001", "sn": "56812"}],
    powerPack: "55339 + 55342",
    bCharger: "56694",
    fw: "7.9",
    extra: ["TAB723", "IV-P-DX654"],
    note: "Indicato come 'FR 1'. Due Power-Pack (55339 e 55342). STR001: 56812 dalla relazione parco; il modulo matricole riporta 56813 (scambio con 56808, da verificare).",
    parametri: {"fw": "7.9", "maxspeed": "3100", "maxspeedmtheadup": "3000", "maxspeedmtheaddwn": "3000", "maxspeedmtfeetup": "3000", "maxspeedmtfeetdwn": "3000", "startstepplanedwn": "30", "stopstepplanedwn": "10", "startstepplaneup": "85", "stopstepplaneup": "80", "heavyloadspeed": "1500", "heavyloadpress": "70", "actverworkpos": "5.8", "actveridlepos": "4.7", "acthorworkpos": "10.4", "acthoridlepos": "4.7", "laserposref": "1350", "laserunloaddelta": "40", "horizzallingwindow": "160", "horizzallingcentro": "1380", "unlinkanglediffmax": "10", "powrofftime": "3600", "freeworkpressthr": "30", "legpositionsensmodel": "0", "uloadinclinationoffset": "-3", "mininclianitionimuerr": "0.5", "actuatormovingtime": "0.5", "switchrealeasetime": "0.5", "swrelalarmenable": "1", "weightoffset": "32.8", "weightgain": "0.44", "systemserialnumber": "56809", "loadtotalcycles": "0", "unloadtotalcycles": "0"}
  },
  {
    sn: "58424",
    cliente: "Reims",
    paese: "Francia",
    clienteRelazione: "CHU DE REIMS",
    fs: "58425",
    supporto: {"tipo": "EDEN-BS8 070", "sn": "55284"},
    barellini: [{"tipo": "STR001", "sn": "58426"}, {"tipo": "STR002", "sn": "55245"}],
    powerPack: "55344 + 55345",
    bCharger: "56953",
    fw: "7.9",
    extra: ["TAB723", "IV-P-DX654"],
    note: "Due Power-Pack (55344 e 55345).",
    parametri: {"fw": "7.9", "maxspeed": "3100", "maxspeedmtheadup": "3000", "maxspeedmtheaddwn": "3000", "maxspeedmtfeetup": "3000", "maxspeedmtfeetdwn": "3000", "startstepplanedwn": "30", "stopstepplanedwn": "20", "startstepplaneup": "85", "stopstepplaneup": "80", "heavyloadspeed": "1500", "heavyloadpress": "70", "actverworkpos": "10.1", "actveridlepos": "8.7", "acthorworkpos": "10.4", "acthoridlepos": "4.5", "laserposref": "1350", "laserunloaddelta": "40", "horizzallingwindow": "140", "unlinkanglediffmax": "10.0", "powrofftime": "3600", "freeworkpressthr": "30", "legpositionsensmodel": "0", "uloadinclinationoffset": "-3.0", "mininclianitionimuerr": "0.5", "actuatormovingtime": "0.50", "switchrealeasetime": "0.50", "swrelalarmenable": "1", "weightoffset": "28.73", "weightgain": "0.40", "loadtotalcycles": "0", "unloadtotalcycles": "0"}
  },
  {
    sn: "59024",
    cliente: "Les Dauphins",
    paese: "Francia",
    clienteRelazione: "NORMANDY AMBULANCES",
    fs: "58999",
    supporto: {"tipo": "SIDESLIDE-SPARK", "sn": "57350"},
    barellini: [{"tipo": "STR001", "sn": "59088"}, {"tipo": "STR002", "sn": "55615"}],
    powerPack: "55320 + 55322",
    bCharger: "33425",
    fw: "7.9",
    extra: ["TAB723", "IV-P-DX654", "H-RAIL593", "F-RAIL594"],
    note: "Indicato come 'Les Dauphins 1'. Due Power-Pack (55320 e 55322).",
    parametri: {"fw": "7.9", "maxspeed": "3100", "maxspeedmtheadup": "3000", "maxspeedmtheaddwn": "3000", "maxspeedmtfeetup": "3000", "maxspeedmtfeetdwn": "3000", "startstepplanedwn": "15", "stopstepplanedwn": "10", "startstepplaneup": "10", "stopstepplaneup": "80", "heavyloadspeed": "1500", "heavyloadpress": "70", "actverworkpos": "9.7", "actveridlepos": "8.6", "acthorworkpos": "10.4", "acthoridlepos": "4.5", "laserposref": "1350", "laserunloaddelta": "50", "horizzallingwindow": "250", "horizzallingcentro": "1360", "unlinkanglediffmax": "10", "powrofftime": "3600", "freeworkpressthr": "30", "legpositionsensmodel": "0", "uloadinclinationoffset": "-3", "mininclianitionimuerr": "0.5", "actuatormovingtime": "0.50", "switchrealeasetime": "0.50", "swrelalarmenable": "1", "weightoffset": "38.20", "weightgain": "0.39", "systemserialnumber": "59024", "loadtotalcycles": "0", "unloadtotalcycles": "0"}
  },
  {
    sn: "59025",
    cliente: "Les Dauphins",
    paese: "Francia",
    clienteRelazione: "NORMANDY AMBULANCES",
    fs: "59000",
    supporto: {"tipo": "SIDESLIDE-SPARK", "sn": "57351"},
    barellini: [{"tipo": "STR002", "sn": "59067"}],
    powerPack: "55319 + 55321",
    bCharger: "34096",
    fw: "7.9",
    extra: ["TAB723", "IV-P-DX654", "H-RAIL593", "F-RAIL594"],
    note: "Indicato come 'Les Dauphins 2'. Due Power-Pack (55319 e 55321).",
    parametri: {"fw": "7.9", "maxspeed": "3100", "maxspeedmtheadup": "3000", "maxspeedmtheaddwn": "3000", "maxspeedmtfeetup": "3000", "maxspeedmtfeetdwn": "3000", "startstepplanedwn": "15", "stopstepplanedwn": "10", "startstepplaneup": "100", "stopstepplaneup": "80", "heavyloadspeed": "1500", "heavyloadpress": "70", "actverworkpos": "8.7", "actveridlepos": "7.4", "acthorworkpos": "10.4", "acthoridlepos": "4.5", "laserposref": "1370", "laserunloaddelta": "60", "horizzallingwindow": "250", "horizzallingcentro": "1360", "unlinkanglediffmax": "10.0", "powrofftime": "3600", "freeworkpressthr": "30", "legpositionsensmodel": "0", "uloadinclinationoffset": "-3.0", "mininclianitionimuerr": "0.5", "actuatormovingtime": "0.50", "switchrealeasetime": "0.50", "swrelalarmenable": "1", "weightoffset": "38.20", "weightgain": "0.39", "systemserialnumber": "59025", "loadtotalcycles": "0", "unloadtotalcycles": "0"}
  },
  {
    sn: "61278",
    cliente: "ASV",
    paese: "Svizzera",
    clienteRelazione: "ASV AMBULANCES",
    fs: "61201",
    supporto: {"tipo": "SIDESLIDE-SPARK", "sn": "58549"},
    barellini: [{"tipo": "STR001", "sn": "61277"}],
    powerPack: "54039",
    bCharger: "58996",
    fw: "7.9",
    extra: ["HE811", "TAB723", "IV-P-DX654-S"],
    note: "Altezza piano ambulanza comunicata: 640 mm. Montato su SideSlide Spark: h 125 mm.",
    parametri: {"fw": "7.9", "maxspeed": "3100", "maxspeedmtheadup": "3000", "maxspeedmtheaddwn": "3000", "maxspeedmtfeetup": "3000", "maxspeedmtfeetdwn": "3000", "startstepplanedwn": "15", "stopstepplanedwn": "10", "startstepplaneup": "100", "stopstepplaneup": "80", "heavyloadspeed": "1500", "heavyloadpress": "70", "actverworkpos": "9.2", "actveridlepos": "7.9", "acthorworkpos": "10.4", "acthoridlepos": "4.5", "laserposref": "1350", "laserunloaddelta": "40", "horizzallingwindow": "250", "horizzallingcentro": "1440", "unlinkanglediffmax": "10", "powrofftime": "3600", "freeworkpressthr": "30", "legpositionsensmodel": "0", "uloadinclinationoffset": "-3", "mininclianitionimuerr": "0.5", "actuatormovingtime": "0.5", "switchrealeasetime": "0.5", "swrelalarmenable": "1", "weightoffset": "32.1", "weightgain": "0.40", "loadtotalcycles": "0", "unloadtotalcycles": "0"}
  },
  {
    sn: "65494",
    cliente: "Poitiers 1",
    paese: "Francia",
    fs: "62065",
    supporto: {"tipo": "EDEN-BS8 070", "sn": "62770"},
    barellini: [{"tipo": "STR001", "sn": "65524"}],
    powerPack: "58667",
    bCharger: "65437",
    fw: "7.9",
    extra: [],
    parametri: {"fw": "7.9", "maxspeed": "3100", "maxspeedmtheadup": "3000", "maxspeedmtheaddwn": "3000", "maxspeedmtfeetup": "3000", "maxspeedmtfeetdwn": "3000", "startstepplanedwn": "15", "stopstepplanedwn": "10", "startstepplaneup": "100", "stopstepplaneup": "80", "heavyloadspeed": "1500", "heavyloadpress": "70", "actverworkpos": "8.8", "actveridlepos": "7.6", "acthorworkpos": "10.4", "acthoridlepos": "4.5", "laserposref": "1350", "laserunloaddelta": "60", "horizzallingwindow": "250", "horizzallingcentro": "1440", "unlinkanglediffmax": "10", "powrofftime": "3600", "freeworkpressthr": "30", "legpositionsensmodel": "1", "uloadinclinationoffset": "-3", "mininclianitionimuerr": "0.5", "actuatormovingtime": "0.5", "switchrealeasetime": "0.5", "swrelalarmenable": "1", "weightoffset": "30.20", "weightgain": "0.43", "loadtotalcycles": "0", "unloadtotalcycles": "0"}
  },
  {
    sn: "65495",
    cliente: "Poitiers 2",
    paese: "Francia",
    fs: "62062",
    supporto: {"tipo": "EDEN-BS8 070", "sn": "62771"},
    barellini: [{"tipo": "STR001", "sn": "65525"}],
    powerPack: "58666",
    bCharger: "65442",
    fw: "7.9",
    extra: [],
    parametri: {"fw": "7.9", "maxspeed": "3100", "maxspeedmtheadup": "3000", "maxspeedmtheaddwn": "3000", "maxspeedmtfeetup": "3000", "maxspeedmtfeetdwn": "3000", "startstepplanedwn": "15", "stopstepplanedwn": "10", "startstepplaneup": "100", "stopstepplaneup": "80", "heavyloadspeed": "1500", "heavyloadpress": "70", "actverworkpos": "8.3", "actveridlepos": "7.0", "acthorworkpos": "10.4", "acthoridlepos": "4.5", "laserposref": "1300", "laserunloaddelta": "40", "horizzallingwindow": "250", "horizzallingcentro": "1440", "unlinkanglediffmax": "10.0", "powrofftime": "3600", "freeworkpressthr": "30", "legpositionsensmodel": "1", "uloadinclinationoffset": "-3", "mininclianitionimuerr": "0.5", "actuatormovingtime": "0.50", "switchrealeasetime": "0.50", "swrelalarmenable": "1", "weightoffset": "22.20", "weightgain": "0.46", "loadtotalcycles": "0", "unloadtotalcycles": "0"}
  },
  {
    sn: "65496",
    cliente: "Poitiers 3",
    paese: "Francia",
    fs: "62064",
    supporto: {"tipo": "EDEN-BS8 070", "sn": "65361"},
    barellini: [{"tipo": "STR001", "sn": "65526"}],
    powerPack: "58669",
    bCharger: "65441",
    fw: "7.9",
    extra: [],
    parametri: {"fw": "7.9", "maxspeed": "3100", "maxspeedmtheadup": "3000", "maxspeedmtheaddwn": "3000", "maxspeedmtfeetup": "3000", "maxspeedmtfeetdwn": "3000", "startstepplanedwn": "15", "stopstepplanedwn": "10", "startstepplaneup": "100", "stopstepplaneup": "80", "heavyloadspeed": "1500", "heavyloadpress": "70", "actverworkpos": "9", "actveridlepos": "7.8", "acthorworkpos": "10.4", "acthoridlepos": "4.5", "laserposref": "1350", "laserunloaddelta": "40", "horizzallingwindow": "250", "horizzallingcentro": "1460", "unlinkanglediffmax": "10", "powrofftime": "3600", "freeworkpressthr": "20", "legpositionsensmodel": "1", "uloadinclinationoffset": "-3", "mininclianitionimuerr": "0.5", "actuatormovingtime": "0.5", "switchrealeasetime": "0.5", "swrelalarmenable": "1", "weightoffset": "21.9", "weightgain": "0.48", "loadtotalcycles": "0", "unloadtotalcycles": "0"}
  },
  {
    sn: "65497",
    cliente: "Poitiers 4",
    paese: "Francia",
    fs: "",
    supporto: null,
    barellini: [{"tipo": "STR002", "sn": "5833"}],
    powerPack: "58670",
    bCharger: "65439",
    fw: "7.9",
    extra: [],
    note: "Fornito senza SPARK-FS e senza supporto.",
    parametri: {"fw": "7.9", "maxspeed": "3100", "maxspeedmtheadup": "3000", "maxspeedmtheaddwn": "3000", "maxspeedmtfeetup": "3000", "maxspeedmtfeetdwn": "3000", "startstepplanedwn": "15", "stopstepplanedwn": "10", "startstepplaneup": "100", "stopstepplaneup": "80", "heavyloadspeed": "1500", "heavyloadpress": "70", "actverworkpos": "8.9", "actveridlepos": "7.6", "acthorworkpos": "10.4", "acthoridlepos": "4.5", "laserposref": "1300", "laserunloaddelta": "40", "horizzallingwindow": "250", "horizzallingcentro": "1460", "unlinkanglediffmax": "10", "powrofftime": "3600", "freeworkpressthr": "30", "legpositionsensmodel": "1", "uloadinclinationoffset": "-3", "mininclianitionimuerr": "0.5", "actuatormovingtime": "0.5", "switchrealeasetime": "0.5", "swrelalarmenable": "1", "weightoffset": "28.00", "weightgain": "0.48", "systemserialnumber": "65497", "loadtotalcycles": "0", "unloadtotalcycles": "0"}
  },
  {
    sn: "65498",
    cliente: "Poitiers 5",
    paese: "Francia",
    fs: "",
    supporto: null,
    barellini: [],
    powerPack: "58668",
    bCharger: "65438",
    fw: "7.9",
    extra: [],
    note: "Fornito senza SPARK-FS, senza barellino e senza supporto.",
    parametri: {"fw": "7.9", "maxspeed": "3100", "maxspeedmtheadup": "3000", "maxspeedmtheaddwn": "3000", "maxspeedmtfeetup": "3000", "maxspeedmtfeetdwn": "3000", "startstepplanedwn": "15", "stopstepplanedwn": "10", "startstepplaneup": "100", "stopstepplaneup": "80", "heavyloadspeed": "1500", "heavyloadpress": "70", "actverworkpos": "8.2", "actveridlepos": "7.1", "acthorworkpos": "10.4", "acthoridlepos": "6.5", "laserposref": "1300", "laserunloaddelta": "40", "horizzallingwindow": "250", "horizzallingcentro": "1460", "unlinkanglediffmax": "10", "powrofftime": "3600", "freeworkpressthr": "30", "legpositionsensmodel": "1", "uloadinclinationoffset": "-3", "mininclianitionimuerr": "0.5", "actuatormovingtime": "0.5", "switchrealeasetime": "0.5", "swrelalarmenable": "1", "weightoffset": "24.00", "weightgain": "0.48", "systemserialnumber": "65498", "loadtotalcycles": "0", "unloadtotalcycles": "0"}
  },
  {
    sn: "65499",
    cliente: "Poitiers 6",
    paese: "Francia",
    fs: "",
    supporto: null,
    barellini: [],
    powerPack: "58671",
    bCharger: "65440",
    fw: "7.9",
    extra: [],
    note: "Fornito senza SPARK-FS, senza barellino e senza supporto. ICCID SIM gateway: 89882390000405145387.",
    parametri: {"fw": "7.9", "maxspeed": "3100", "maxspeedmtheadup": "3000", "maxspeedmtheaddwn": "3000", "maxspeedmtfeetup": "3000", "maxspeedmtfeetdwn": "3000", "startstepplanedwn": "15", "stopstepplanedwn": "10", "startstepplaneup": "100", "stopstepplaneup": "80", "heavyloadspeed": "1500", "heavyloadpress": "70", "actverworkpos": "8.6", "actveridlepos": "7.5", "acthorworkpos": "10.4", "acthoridlepos": "4.5", "laserposref": "1300", "laserunloaddelta": "40", "horizzallingwindow": "250", "horizzallingcentro": "1440", "unlinkanglediffmax": "10", "powrofftime": "3600", "freeworkpressthr": "30", "legpositionsensmodel": "1", "uloadinclinationoffset": "-3", "mininclianitionimuerr": "0.5", "actuatormovingtime": "0.5", "switchrealeasetime": "0.5", "swrelalarmenable": "1", "weightoffset": "31.3", "weightgain": "0.34", "systemserialnumber": "65499", "loadtotalcycles": "0", "unloadtotalcycles": "0"}
  },
  {
    sn: "67457",
    cliente: "TIB 7",
    paese: "Francia",
    fs: "62063",
    supporto: {"tipo": "EDEN-BS8 070", "sn": "59587"},
    barellini: [{"tipo": "STR001", "sn": "67458"}],
    powerPack: "58682",
    bCharger: "62067",
    fw: "7.9",
    extra: [],
    parametri: {"fw": "7.9", "maxspeed": "3100", "maxspeedmtheadup": "3000", "maxspeedmtheaddwn": "3000", "maxspeedmtfeetup": "3000", "maxspeedmtfeetdwn": "3000", "startstepplanedwn": "15", "stopstepplanedwn": "10", "startstepplaneup": "100", "stopstepplaneup": "80", "heavyloadspeed": "1500", "heavyloadpress": "70", "actverworkpos": "8", "actveridlepos": "6.7", "acthorworkpos": "10.4", "acthoridlepos": "7.5", "laserposref": "1335", "laserunloaddelta": "40", "horizzallingwindow": "250", "horizzallingcentro": "1440", "unlinkanglediffmax": "10", "powrofftime": "3600", "freeworkpressthr": "30", "legpositionsensmodel": "1", "uloadinclinationoffset": "-3", "mininclianitionimuerr": "0.5", "actuatormovingtime": "0.70", "switchrealeasetime": "0.5", "swrelalarmenable": "1", "weightoffset": "32.80", "weightgain": "0.35", "systemserialnumber": "67457", "loadtotalcycles": "0", "unloadtotalcycles": "0"}
  },
  {
    sn: "22 25999",
    cliente: "Ourson Bleu",
    paese: "Francia",
    fs: "31370",
    supporto: {"tipo": "EDEN04-SPARK", "sn": "22 24796"},
    barellini: [{"tipo": "STR002", "sn": "10114"}],
    powerPack: "30587",
    bCharger: "",
    fw: "",
    extra: ["TAB723", "IV-P-DX654"],
    note: "Dati dalla relazione parco (13/10/2026): nessuna cartella né scheda di collaudo su SharePoint."
  }
];

/* Stessa pulizia usata dal modulo per il nome della cartella/file */
function sparkSnKey(sn) {
  return String(sn || "").trim().replace(/[^a-zA-Z0-9_-]+/g, "").toUpperCase();
}

function sparkFindUnit(sn) {
  const key = sparkSnKey(sn);
  if (!key) return null;
  return SPARK_FLEET.find(u => sparkSnKey(u.sn) === key) || null;
}

/* Codice elemento aggiuntivo -> chiave della casella nel modulo (es. "IV-P-DX654-S" -> "extra-ivpdx654s") */
function sparkExtraKey(code) {
  return "extra-" + String(code).toLowerCase().replace(/[^a-z0-9]/g, "");
}
