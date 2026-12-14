/* ============================================================
   KONTEN CERITA — Moni Pemimpin Hutan
   NASKAH RESMI: docs/story-script-source.md
   Disalin persis dari Google Doc "Kisah Moni: Research and
   Story Script" bagian 5 dan 6 (17 Okt 2026).
   Jangan ubah kalimat tanpa persetujuan pemilik produk.
   ============================================================ */

export const STORY = {
  id: 'moni-pemimpin-hutan',
  title: 'Moni Pemimpin Hutan',
  subtitle: 'Cerita rakyat Sunda, diceritakan ulang',
  duration: '4 menit',
  pages: 17,
  sticker: { emoji: '🦋', name: 'Kupu-Kupu Hutan', message: 'Kamu hebat!' },
};

/* Kata Baru — 4 kata, kalimat persis dokumen bagian 6 */
export const KATA_BARU = {
  lutung: {
    word: 'lutung',
    emoji: '🐒',
    def: 'Lutung adalah monyet berbulu hitam yang suka makan daun.',
  },
  berani: {
    word: 'berani',
    emoji: '💪',
    def: 'Berani artinya tetap berbuat baik, walaupun kita takut.',
  },
  adil: {
    word: 'adil',
    emoji: '⚖️',
    def: 'Adil artinya memperlakukan semua dengan sama.',
  },
  maaf: {
    word: 'maaf',
    emoji: '🤝',
    def: 'Maaf adalah kata yang kita ucapkan saat kita berbuat salah.',
  },
};

/* Pantun pembuka — persis halaman 1 dokumen */
export const PANTUN = [
  'Burung pipit terbang ke dahan,',
  'hinggap sebentar di pohon jati.',
  'Mari dengar kisah di hutan,',
  'tentang Moni yang baik hati.',
];

/* ------------------------------------------------------------
   17 halaman. `actors` memakai koordinat persen pada panggung.
   `props` adalah benda kecil yang menempel pada adegan.
   ------------------------------------------------------------ */
export const PAGES = [
  {
    n: 1,
    scene: 'gathering',
    variant: 'day',
    mood: 'happy',
    text: 'Sampurasun! Aku Moni, si *lutung* kecil dari hutan. Dengarkan pantunku, ya. Burung pipit terbang ke dahan, hinggap sebentar di pohon jati. Mari dengar kisah di hutan, tentang Moni yang baik hati.',
    actors: [
      { who: 'moni', pose: 'wave', x: 50, y: 95, w: 168 },
      { who: 'birds', x: 14, y: 42, w: 82 },
    ],
    extra: 'pantun',
    kata: 'lutung',
  },
  {
    n: 2,
    scene: 'gathering',
    variant: 'day',
    mood: 'happy',
    text: 'Suatu hari, Ayah Raja Tua memilihku untuk memimpin hutan, karena aku suka menolong dan adil. Kak Rara cemberut. Pak Babi Hutan bilang, “Moni terlalu kecil untuk jadi pemimpin.”',
    actors: [
      { who: 'birds', x: 58, y: 28, w: 62, back: true },
      { who: 'babi', pose: 'grumble', x: 22, y: 96, w: 130 },
      { who: 'raja', pose: 'point', x: 45, y: 94, w: 124 },
      { who: 'moni', pose: 'talk', x: 68, y: 95, w: 124 },
      { who: 'rara', pose: 'frown', x: 85, y: 94, w: 100 },
    ],
  },
  {
    n: 3,
    scene: 'nest',
    variant: 'night',
    mood: 'calm',
    text: 'Malam itu, Kak Rara mengendap-endap. Dia mengoleskan getah lengket ke buluku saat aku tidur.',
    actors: [
      { who: 'moni', pose: 'sleep', x: 42, y: 91, w: 148 },
      { who: 'rara', pose: 'sneak', x: 74, y: 92, w: 120 },
    ],
    props: [{ kind: 'bed', x: 42, y: 98, h: 16 }],
    extra: 'fireflies',
  },
  {
    n: 4,
    scene: 'path',
    variant: 'morning',
    mood: 'sad',
    text: 'Pagi harinya, buluku hitam dan lengket. Kak Rara bilang aku sakit, jadi aku harus pergi ke ujung hutan. Aku sedih sekali.',
    actors: [
      { who: 'moni', pose: 'sad', x: 48, y: 94, w: 152, sticky: true },
      { who: 'birds', x: 80, y: 36, w: 74 },
    ],
    extra: 'fallingLeaves',
  },
  {
    n: 5,
    scene: 'path',
    variant: 'morning',
    mood: 'happy',
    text: 'Di ujung hutan, aku mendengar suara tangisan. Ternyata Cici Kancil tersesat. Aku harus *berani* menolongnya!',
    actors: [
      { who: 'cici', pose: 'cry', x: 33, y: 93, w: 114 },
      { who: 'moni', pose: 'talk', x: 63, y: 94, w: 134 },
    ],
    kata: 'berani',
  },
  {
    n: 6,
    scene: 'path',
    variant: 'morning',
    mood: 'calm',
    text: '“Tidak apa-apa menangis, Cici,” kataku sambil memeluknya. Kami berjalan bersama sampai Cici bertemu ibunya.',
    actors: [
      { who: 'moni', pose: 'hug', x: 34, y: 94, w: 142 },
      { who: 'cici', pose: 'happy', x: 47, y: 93, w: 100 },
      { who: 'ciciMom', pose: 'smile', x: 79, y: 94, w: 150 },
    ],
    tip: 'Kalau kamu sedih atau tersesat, boleh kok menangis. Lalu cari orang dewasa yang kamu percaya, ya.',
  },
  {
    n: 7,
    scene: 'kurahouse',
    variant: 'day',
    mood: 'happy',
    text: 'Di jalan, kami bertemu Pak Kura. Pak Kura memasak sup daun yang hangat, lalu membaginya dengan kami.',
    actors: [
      { who: 'kura', pose: 'stir', x: 22, y: 95, w: 150 },
      { who: 'moni', pose: 'talk', x: 64, y: 94, w: 112 },
      { who: 'cici', pose: 'happy', x: 82, y: 95, w: 96 },
    ],
    props: [{ kind: 'soup', x: 52, y: 97, h: 15 }],
  },
  {
    n: 8,
    scene: 'pond',
    variant: 'day',
    mood: 'happy',
    text: 'Pak Kura menunjukkan kolam yang jernih. Aku mandi, dan buluku bersih dan berkilau lagi!',
    actors: [
      { who: 'moni', pose: 'wash', x: 48, y: 95, w: 150 },
      { who: 'kura', pose: 'smile', x: 18, y: 93, w: 104 },
      { who: 'cici', pose: 'happy', x: 82, y: 94, w: 92, back: true },
    ],
    extra: 'sparkle',
    front: 'waterfront',
  },
  {
    n: 9,
    scene: 'clearing',
    variant: 'sunny',
    mood: 'happy',
    text: 'Aku pulang. Kak Rara mengajakku lomba ekor paling berkilau. Ayah menilai dengan *adil*. Kak Rara menang, dan aku bilang, “Selamat, Kak!”',
    actors: [
      { who: 'raja', pose: 'smile', x: 19, y: 93, w: 124 },
      { who: 'rara', pose: 'proud', x: 47, y: 95, w: 150 },
      { who: 'moni', pose: 'clap', x: 76, y: 94, w: 118 },
    ],
    props: [{ kind: 'shine', x: 63, y: 72, h: 11 }],
    kata: 'adil',
  },
  {
    n: 10,
    scene: 'clearing',
    variant: 'storm',
    mood: 'tense',
    text: 'Tiba-tiba, langit menjadi gelap. Angin bertiup kencang. Badai datang! Sarang-sarang burung bergoyang.',
    actors: [
      { who: 'moni', pose: 'think', x: 27, y: 94, w: 134 },
      { who: 'birds', x: 76, y: 40, w: 82 },
    ],
    extra: 'rain',
  },
  {
    n: 11,
    scene: 'clearing',
    variant: 'storm',
    mood: 'calm',
    text: '',
    choice: 'c1',
    actors: [
      { who: 'birds', x: 78, y: 26, w: 66, back: true },
      { who: 'moni', pose: 'think', x: 28, y: 87, w: 140 },
    ],
    extra: 'rain',
  },
  {
    n: 12,
    scene: 'cave',
    variant: 'storm',
    mood: 'tense',
    text: '“Aku punya ide! Kita bawa sarang ke gua batu.” Aku, Cici, dan teman-teman membawanya bersama. Kak Rara bersembunyi supaya bulunya tidak kotor.',
    actors: [
      { who: 'kura', pose: 'stir', x: 12, y: 94, w: 98, back: true },
      { who: 'rara', pose: 'hide', x: 88, y: 95, w: 102, back: true },
      { who: 'moni', pose: 'carry', x: 38, y: 94, w: 144 },
      { who: 'cici', pose: 'happy', x: 61, y: 93, w: 100 },
    ],
    props: [
      { kind: 'nest', x: 62, y: 89, h: 7 },
    ],
  },
  {
    n: 13,
    scene: 'gathering',
    variant: 'after',
    mood: 'calm',
    text: 'Badai pun reda. Semua hewan berkumpul. Pak Babi Hutan menunduk dan berkata, “Aku salah. Pemimpin itu bukan yang paling besar, tapi yang paling peduli.”',
    actors: [
      { who: 'cici', pose: 'happy', x: 14, y: 94, w: 94 },
      { who: 'babi', pose: 'bow', x: 30, y: 93, w: 150 },
      { who: 'moni', pose: 'talk', x: 64, y: 94, w: 122 },
      { who: 'rara', pose: 'sorry', x: 84, y: 94, w: 108 },
    ],
    extra: 'culture',
  },
  {
    n: 14,
    scene: 'gathering',
    variant: 'day',
    mood: 'sad',
    text: 'Kak Rara mendekat dengan kepala tertunduk. “*Maaf*, Moni. Aku yang mengoleskan getah itu,” katanya pelan.',
    actors: [
      { who: 'rara', pose: 'sorry', x: 39, y: 94, w: 144 },
      { who: 'moni', pose: 'talk', x: 68, y: 94, w: 124 },
      { who: 'cici', pose: 'sad', x: 87, y: 95, w: 88, back: true },
    ],
    kata: 'maaf',
  },
  {
    n: 15,
    scene: 'gathering',
    variant: 'sunset',
    mood: 'calm',
    text: '',
    choice: 'c2',
    actors: [
      { who: 'rara', pose: 'sorry', x: 34, y: 82, w: 128 },
      { who: 'moni', pose: 'think', x: 68, y: 82, w: 126 },
    ],
  },
  {
    n: 16,
    scene: 'gathering',
    variant: 'sunset',
    mood: 'happy',
    text: 'Hari itu, semua hewan memilihku menjadi pemimpin hutan. Aku memeluk Kak Rara, lalu kami memperbaiki sarang bersama.',
    actors: [
      { who: 'raja', pose: 'smile', x: 17, y: 94, w: 112, back: true },
      { who: 'moni', pose: 'hug', x: 40, y: 94, w: 142 },
      { who: 'rara', pose: 'hug', x: 57, y: 93, w: 118 },
      { who: 'cici', pose: 'happy', x: 77, y: 94, w: 96 },
      { who: 'kura', pose: 'smile', x: 7, y: 97, w: 86 },
    ],
    props: [
      { kind: 'nest', x: 70, y: 98, h: 10 },
    ],
    extra: 'hearts',
  },
  {
    n: 17,
    scene: 'gathering',
    variant: 'sunset',
    mood: 'happy',
    text: 'Sekarang aku tahu, siapa pun bisa jadi pemimpin. Anak perempuan atau anak laki-laki, besar atau kecil. Yang penting, kita peduli dan adil. Terima kasih sudah mendengarkan ceritaku! Yuk, kita ngobrol sebentar.',
    actors: [
      { who: 'raja', pose: 'smile', x: 17, y: 94, w: 112, back: true },
      { who: 'moni', pose: 'cheer', x: 46, y: 94, w: 154 },
      { who: 'rara', pose: 'hug', x: 66, y: 93, w: 118 },
      { who: 'cici', pose: 'happy', x: 84, y: 94, w: 92 },
      { who: 'birds', x: 91, y: 36, w: 76 },
    ],
  },
];

/* ------------------------------------------------------------
   Dua momen pilihan. B tidak pernah "salah".
   Teks pilihan dan tips persis dokumen bagian 6.
   ------------------------------------------------------------ */
export const CHOICES = {
  c1: {
    q: 'Aduh, apa yang harus aku lakukan? Menolong burung menyelamatkan sarangnya, atau bersembunyi menjaga buah-buahanku?',
    a: { label: 'Moni membawa sarang burung', art: 'nest' },
    b: { label: 'Moni memeluk tumpukan buah', art: 'fruit' },
    onA: '“Aku punya ide! Kita bawa sarang ke gua batu.”',
    tip: 'Hmm, pemimpin yang baik menolong teman dulu. Buah bisa dicari lagi. Ayo kita pilih lagi!',
    realTip: 'Kalau ada badai, tetap di dalam rumah dan dekat dengan orang dewasa, ya.',
    value: 'menolong',
  },
  c2: {
    q: 'Kak Rara sudah minta maaf. Apa yang harus aku lakukan? Memaafkan Kak Rara dan mengajaknya membantu, atau menyuruhnya pergi?',
    a: { label: 'Memaafkan Kak Rara dan mengajaknya membantu', art: 'hug' },
    b: { label: 'Menyuruhnya pergi', art: 'away' },
    onA: 'Aku memeluk Kak Rara, lalu kami memperbaiki sarang bersama.',
    tip: 'Semua orang pernah salah. Minta maaf itu berani, dan memaafkan juga berani. Ayo kita pilih lagi!',
    realTip: '',
    value: 'memaafkan',
  },
};

/* ------------------------------------------------------------
   Check-in: 3 pertanyaan, semua jawaban bergambar.
   Isi pertanyaan, gambar, dan balasan persis dokumen bagian 6.
   Dokumen menuliskan "right answer first"; `order` memutar
   urutan tampil supaya anak tidak selalu menekan yang pertama.
   ------------------------------------------------------------ */
export const CHECKIN = [
  {
    q: 'Kenapa hewan-hewan memilih Moni jadi pemimpin?',
    options: [
      { emoji: '🐦', label: 'Moni menolong burung', art: 'helpBird' },
      { emoji: '🐗', label: 'Pak Babi Hutan paling besar', art: 'bigBabi' },
      { emoji: '✨', label: 'Kak Rara ekornya berkilau', art: 'shinyTail' },
    ],
    order: [1, 2, 0],
    correct: 0,
    onWrong: 'Hmm, coba lihat lagi, ya!',
    onRight: 'Betul! Pemimpin itu yang peduli pada teman.',
  },
  {
    q: 'Bagaimana perasaan Moni waktu harus pergi dari rumah?',
    face: true,
    options: [
      { emoji: '😢', label: 'Sedih' },
      { emoji: '😊', label: 'Senang' },
      { emoji: '😠', label: 'Marah' },
    ],
    order: [1, 0, 2],
    correct: 0,
    onWrong: 'Hmm, coba lihat lagi, ya!',
    onRight: 'Iya, Moni sedih. Tidak apa-apa merasa sedih.',
  },
  {
    q: 'Gambar mana yang menunjukkan berani?',
    options: [
      { emoji: '🐒', label: 'Moni menolong Cici', art: 'helpCici' },
      { emoji: '🙈', label: 'Moni bersembunyi', art: 'hide' },
      { emoji: '😴', label: 'Moni tidur', art: 'sleep' },
    ],
    order: [2, 0, 1],
    correct: 0,
    onWrong: 'Hmm, coba lihat lagi, ya!',
    onRight: 'Hebat! Berani artinya tetap berbuat baik walaupun takut.',
  },
];

/* Empat wajah persis dokumen: senang, sedih, takut, marah */
export const FEELINGS = [
  { emoji: '😄', label: 'Senang' },
  { emoji: '😢', label: 'Sedih' },
  { emoji: '😨', label: 'Takut' },
  { emoji: '😠', label: 'Marah' },
];

export const TRUSTED = [
  { label: 'Bunda / Ayah' },
  { label: 'Guru' },
  { label: 'Nenek / Kakek' },
];

export const CULTURE_FACT = {
  title: 'Tahukah kamu?',
  emoji: '🐒',
  text: 'Tahukah kamu? Lutung jawa adalah hewan asli Indonesia. Bulunya hitam, makanannya daun, dan mereka tinggal berkelompok bersama keluarganya. Cerita Lutung Kasarung berasal dari tanah Sunda, Jawa Barat. Dulu, cerita ini dibawakan sambil dilagukan oleh juru pantun.',
  source: '',
};

/* Tips nyata per halaman (persis dokumen bagian 6) */
export const PAGE_TIPS = {
  6: 'Kalau kamu sedih atau tersesat, boleh kok menangis. Lalu cari orang dewasa yang kamu percaya, ya.',
  12: 'Kalau ada badai, tetap di dalam rumah dan dekat dengan orang dewasa, ya.',
};

/* Bahan obrolan orang tua — persis dokumen bagian 6 */
export const CONVERSATION_STARTERS = [
  'Tanyakan: “Kenapa Moni tetap bilang selamat waktu Kak Rara menang?”',
  'Tanyakan: “Pernah tidak kamu menolong teman yang menangis, seperti Moni menolong Cici?”',
  'Tanyakan: “Menurutmu, anak laki-laki boleh menangis tidak? Kenapa?”',
];

export const CONVERSATION_STARTER_IF_B = 'Tanyakan: “Kalau ada teman yang minta maaf ke kamu, apa yang kamu lakukan?”';
