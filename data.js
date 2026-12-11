/* Data klub & bintang nyata (perkiraan, bisa kamu edit sendiri).
   Format klub: [nama, singkatan, rating tim, warna, ['Pemain:POS:rating', ...]] */
const LEAGUES = {
  epl: { name: 'Premier League', flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', clubs: [
    ['Arsenal', 'ARS', 83, '#d9232d', ['Saliba:DEF:87', 'Rice:MID:87', 'Saka:FWD:88']],
    ['Liverpool', 'LIV', 83, '#c8102e', ['Alisson:GK:87', 'Van Dijk:DEF:87', 'Salah:FWD:89', 'Wirtz:MID:86']],
    ['Manchester City', 'MCI', 82, '#6cabdd', ['Rodri:MID:90', 'Haaland:FWD:91', 'Gvardiol:DEF:85']],
    ['Chelsea', 'CHE', 78, '#1d4fd8', ['Palmer:MID:86', 'Enzo Fernandez:MID:84']],
    ['Newcastle', 'NEW', 77, '#2b2b2b', ['Guimaraes:MID:85', 'Gordon:FWD:83']],
    ['Manchester United', 'MUN', 76, '#da291c', ['Bruno Fernandes:MID:86', 'Cunha:FWD:82']],
    ['Tottenham', 'TOT', 76, '#132257', ['Van de Ven:DEF:83', 'Kudus:MID:82', 'Vicario:GK:80']],
    ['Aston Villa', 'AVL', 76, '#7b003c', ['Martinez:GK:85', 'Watkins:FWD:83']],
  ] },
  laliga: { name: 'La Liga', flag: '🇪🇸', clubs: [
    ['Real Madrid', 'RMA', 86, '#f3f3f3', ['Courtois:GK:89', 'Bellingham:MID:90', 'Mbappe:FWD:92', 'Vinicius:FWD:90']],
    ['Barcelona', 'BAR', 85, '#a50044', ['Pedri:MID:88', 'Yamal:FWD:89', 'Lewandowski:FWD:86']],
    ['Atletico Madrid', 'ATM', 81, '#cb3524', ['Oblak:GK:87', 'Griezmann:FWD:85']],
    ['Athletic Club', 'ATH', 77, '#ee2523', ['Unai Simon:GK:83', 'Nico Williams:FWD:84']],
    ['Real Sociedad', 'RSO', 76, '#0067b1', ['Oyarzabal:FWD:83']],
    ['Villarreal', 'VIL', 76, '#f7d417', ['Gerard Moreno:FWD:80']],
    ['Real Betis', 'BET', 76, '#0bb363', ['Isco:MID:80', 'Antony:FWD:79']],
    ['Sevilla', 'SEV', 74, '#d4202a', ['Isaac Romero:FWD:72']],
  ] },
  seriea: { name: 'Serie A', flag: '🇮🇹', clubs: [
    ['Inter', 'INT', 82, '#0b3d91', ['Bastoni:DEF:86', 'Barella:MID:86', 'Lautaro:FWD:88']],
    ['Napoli', 'NAP', 80, '#12a0d7', ['De Bruyne:MID:85', 'McTominay:MID:84', 'Lukaku:FWD:82']],
    ['Juventus', 'JUV', 79, '#e8e8e8', ['Bremer:DEF:84', 'Vlahovic:FWD:82']],
    ['Atalanta', 'ATA', 79, '#1e71b8', ['Lookman:FWD:84', 'De Roon:MID:79']],
    ['AC Milan', 'MIL', 78, '#fb090b', ['Maignan:GK:87', 'Leao:FWD:85']],
    ['Roma', 'ROM', 77, '#8e1f2f', ['Svilar:GK:82', 'Dybala:FWD:83']],
    ['Lazio', 'LAZ', 75, '#87d8f7', ['Provedel:GK:80', 'Zaccagni:FWD:79']],
    ['Fiorentina', 'FIO', 74, '#5b2d8c', ['De Gea:GK:80', 'Kean:FWD:82']],
  ] },
  liga1: { name: 'BRI Super League (Indonesia)', flag: '🇮🇩', clubs: [
    ['Persib Bandung', 'PSB', 72, '#1c4fb5', ['Thom Haye:MID:76', 'Marc Klok:MID:73']],
    ['Persija Jakarta', 'PSJ', 71, '#e8502a', ['Rizky Ridho:DEF:73']],
    ['Borneo FC', 'BOR', 70, '#f08a24', ['Mariano Peralta:FWD:74']],
    ['Persebaya Surabaya', 'PSS', 69, '#18a05a', ['Bruno Moreira:FWD:73']],
    ['Bali United', 'BAL', 68, '#d62f2f', []],
    ['PSM Makassar', 'PSM', 68, '#c4262e', ['Yakob Sayuri:FWD:70']],
    ['Arema FC', 'ARE', 67, '#2a6fd1', []],
    ['Dewa United', 'DEW', 66, '#e0b020', []],
  ] },
};
