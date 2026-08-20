import { ask, card, drill, h, keliru, p, tip, video, LevelSeed } from './dsl';

const BALITSA = 'Balitsa, Petunjuk Teknis Budidaya Cabai Rawit';
const CYBEX = 'Cybex Kementan, Materi Penyuluhan Budidaya Cabai';
const IPB = 'IPB Digitani, Seri Budidaya Cabai';

export const cabaiC1: LevelSeed = {
  commodity: 'CABAI',
  code: 'C1',
  title: 'Semai & Tanam',
  description:
    'Dari memilih benih sampai bibit berdiri tegak di polybag. Tujuh unit, dikerjakan berurutan.',
  estimatedMinutes: 120,
  order: 1,
  mapX: 80,
  mapY: 620,
  shapeVariant: 2,
  units: [
    // ---------------------------------------------------------------- Unit 1
    {
      title: 'Unit 1 · Kenal Cabai Rawit',
      lessons: [
        card(
          'Mulai dari 30 polybag, bukan dari sawah',
          [
            h('Kenapa 30 polybag sudah cukup'),
            p(
              'Tiga puluh polybag cabai rawit butuh lahan sekitar 3 x 4 meter dan modal di kisaran Rp300 ribu untuk benih, media, polybag, dan pupuk. Kalau gagal, yang hilang segitu. Kalau berhasil, satu tanaman sehat bisa memberi 0,5 sampai 1 kg cabai sepanjang masa panen.',
            ),
            p(
              'Jumlah segitu juga masih bisa disiram dan diperiksa satu per satu tiap hari. Ini penting: cabai gagal biasanya bukan karena kurang pupuk, tapi karena masalah kecil tidak ketahuan sejak awal.',
            ),
            tip(
              'Ukur dulu tempatnya',
              'Polybag butuh sinar matahari langsung minimal 6 jam sehari. Halaman yang teduh sepanjang hari lebih baik dipakai untuk hal lain.',
            ),
            keliru(
              'Sering keliru',
              'Menanam 200 polybag di percobaan pertama. Yang terjadi biasanya bukan panen besar, tapi 200 tanaman yang sama-sama tidak terurus.',
            ),
          ],
          BALITSA,
        ),
        card(
          'Siklus 90 hari: apa yang terjadi di tiap fase',
          [
            h('Empat fase yang harus kamu kenali'),
            p(
              'Semai, hari 0 sampai 25. Benih berkecambah 5 sampai 7 hari, lalu tumbuh daun sejati. Yang dikerjakan cuma menyiram halus dan menjaga bibit tidak kepanasan.',
            ),
            p(
              'Vegetatif, hari 25 sampai 60 setelah pindah tanam. Tanaman fokus membentuk batang, cabang, dan daun. Pupuk yang dibutuhkan condong ke nitrogen.',
            ),
            p(
              'Generatif, mulai hari 45 sampai 70. Bunga muncul di percabangan. Kebutuhan bergeser ke fosfor dan kalium. Di fase ini tanaman paling gampang merontokkan bunga kalau kekurangan air.',
            ),
            p(
              'Panen, mulai hari 75 sampai 90, lalu berulang tiap 3 sampai 4 hari sampai tanaman berumur 5 sampai 6 bulan.',
            ),
            tip(
              'Catat tanggal semai',
              'Hampir semua keputusan pemupukan dan penyemprotan dihitung dari umur tanaman. Tanpa tanggal, kamu cuma menebak.',
            ),
          ],
          BALITSA,
        ),
        video('Menonton satu siklus penuh cabai di polybag', 'Bi6HHvO29gw', 'ook tani 93', 11),
        drill('Latihan · Mengenal cabai rawit', [
          ask(
            'Berapa lama benih cabai biasanya mulai berkecambah setelah disemai?',
            ['1 sampai 2 hari', '5 sampai 7 hari', '20 sampai 25 hari'],
            1,
            'Pada media dan kelembapan yang benar, kecambah muncul di hari ke-5 sampai ke-7. Kalau lewat 14 hari belum ada, benih atau medianya bermasalah.',
          ),
          ask(
            'Cabai mulai butuh lebih banyak fosfor dan kalium pada fase apa?',
            ['Fase semai', 'Fase vegetatif', 'Fase generatif saat mulai berbunga'],
            2,
            'Nitrogen menumbuhkan daun. Begitu masuk fase berbunga, giliran fosfor dan kalium yang menentukan bunga jadi buah atau rontok.',
          ),
          ask(
            'Berapa jam sinar matahari langsung minimal yang dibutuhkan cabai per hari?',
            ['2 jam', '4 jam', '6 jam'],
            2,
            'Di bawah 6 jam, tanaman tumbuh memanjang dan kurus, bunganya sedikit, buahnya kecil.',
          ),
        ]),
      ],
    },
    // ---------------------------------------------------------------- Unit 2
    {
      title: 'Unit 2 · Memilih Benih',
      lessons: [
        card(
          'Ciri benih cabai yang layak disemai',
          [
            h('Dari mana benihmu berasal'),
            p(
              'Benih kemasan bersertifikat sudah diuji daya tumbuhnya dan tertera tanggal kedaluwarsa di bungkusnya. Untuk percobaan pertama, ini pilihan paling aman.',
            ),
            p(
              'Kalau mengambil benih sendiri, ambil dari buah yang matang penuh di pohon, warnanya merah tua rata, tidak ada bercak busuk. Induknya harus tanaman yang sehat dan produktif, bukan yang kebetulan tersisa.',
            ),
            p(
              'Benih yang bagus terlihat bernas dan berisi, warnanya krem sampai kuning gading, tidak keriput, tidak berjamur, dan tidak berbau apak.',
            ),
            keliru(
              'Sering keliru',
              'Mengambil benih dari cabai hibrida yang dibeli di pasar. Turunannya tumbuh, tapi sifatnya berantakan: buahnya bisa kecil, tidak seragam, dan tidak sepedas induknya.',
            ),
          ],
          BALITSA,
        ),
        card(
          'Uji rendam sebelum disemai',
          [
            h('Menyisihkan benih kosong dalam satu jam'),
            p(
              'Rendam benih di air hangat kuku selama 1 sampai 6 jam. Benih yang tenggelam berarti berisi dan dipakai. Benih yang mengapung berarti kosong atau rusak, buang saja, jangan sayang.',
            ),
            p(
              'Setelah direndam, tiriskan lalu peram dalam kain lembap selama 12 sampai 24 jam sampai kulitnya mulai pecah. Benih yang sudah pecah akan tumbuh lebih serempak di persemaian.',
            ),
            tip(
              'Air hangat kuku, bukan air panas',
              'Ukurannya: tangan masih nyaman dicelupkan. Air mendidih atau terlalu panas mematikan lembaga benih.',
            ),
            keliru(
              'Sering keliru',
              'Memeram benih sampai akarnya panjang. Akar yang sudah memanjang gampang putus waktu ditanam. Cukup sampai kulit pecah.',
            ),
          ],
          IPB,
        ),
        card(
          'Menghitung kebutuhan benih',
          [
            h('Berapa banyak yang perlu disemai'),
            p(
              'Untuk 30 polybag, semai sekitar 40 benih. Kelebihannya bukan pemborosan: sebagian tidak akan tumbuh, dan sisanya dipakai untuk menyulam tanaman yang mati di minggu pertama.',
            ),
            p(
              'Daya tumbuh benih bersertifikat umumnya di atas 85 persen. Benih simpanan sendiri yang sudah lewat setahun bisa turun jauh di bawah itu, jadi lebihkan jumlahnya.',
            ),
            tip(
              'Uji kecil dulu',
              'Kalau ragu dengan benih simpanan, semai 10 butir di kapas basah. Kalau yang tumbuh kurang dari 7, cari benih lain sebelum kadung menyemai semuanya.',
            ),
          ],
          CYBEX,
        ),
        video(
          'Membuat bibit cabai dari benih, langkah per langkah',
          '4bH_BlfzN3w',
          'Mitra Bertani TV',
          12,
        ),
        drill('Latihan · Memilih dan menyiapkan benih', [
          ask(
            'Saat uji rendam, benih yang mengapung sebaiknya diapakan?',
            [
              'Dipakai duluan karena ringan',
              'Dibuang karena kosong atau rusak',
              'Direndam ulang sampai tenggelam',
            ],
            1,
            'Benih mengapung artinya rongga di dalamnya besar: lembaganya kosong atau sudah rusak. Menyemainya cuma memakan tempat.',
          ),
          ask(
            'Benih diambil dari buah cabai yang seperti apa?',
            [
              'Matang penuh, merah tua, dari tanaman sehat',
              'Masih hijau supaya benihnya muda',
              'Yang sudah jatuh dan membusuk di tanah',
            ],
            0,
            'Benih baru matang sempurna saat buahnya matang penuh di pohon. Buah hijau berarti benihnya belum cukup umur.',
          ),
          ask(
            'Pemeraman benih di kain lembap dihentikan saat apa?',
            ['Kulit benih mulai pecah', 'Akar sudah sepanjang 2 cm', 'Daun pertama muncul'],
            0,
            'Kulit pecah sudah cukup. Akar yang telanjur panjang mudah patah saat dipindah ke media semai.',
          ),
          ask(
            'Untuk 30 polybag, berapa benih yang sebaiknya disemai?',
            ['Tepat 30 butir', 'Sekitar 40 butir', '100 butir'],
            1,
            'Kelebihan sekitar sepertiga dipakai untuk menutup benih yang gagal tumbuh dan untuk menyulam.',
          ),
        ]),
      ],
      quiz: [
        ask(
          'Kenapa tanggal semai perlu dicatat?',
          [
            'Untuk laporan ke penyuluh',
            'Karena jadwal pupuk dan perawatan dihitung dari umur tanaman',
            'Supaya tahu kapan menyiram',
          ],
          1,
        ),
        ask(
          'Berapa lama umumnya cabai rawit mulai bisa dipanen sejak semai?',
          ['30 sampai 40 hari', '75 sampai 90 hari', '150 hari'],
          1,
        ),
        ask(
          'Ciri fisik benih cabai yang layak semai adalah',
          [
            'Keriput dan ringan',
            'Bernas, warna krem merata, tidak berjamur',
            'Berwarna hitam legam',
          ],
          1,
        ),
        ask(
          'Mengambil benih dari cabai hibrida di pasar berisiko karena',
          [
            'Benihnya tidak akan tumbuh sama sekali',
            'Sifat turunannya tidak seragam dan bisa jauh dari induknya',
            'Benihnya beracun',
          ],
          1,
        ),
        ask(
          'Fase generatif pada cabai ditandai oleh',
          ['Munculnya daun sejati pertama', 'Munculnya bunga di percabangan', 'Daun tua menguning'],
          1,
        ),
      ],
    },
    // ---------------------------------------------------------------- Unit 3
    {
      title: 'Unit 3 · Media & Wadah Semai',
      lessons: [
        card(
          'Campuran media semai yang tidak memadat',
          [
            h('Takaran 1 : 1 : 1'),
            p(
              'Campur tanah halus, pupuk kandang atau kompos yang sudah matang, dan sekam bakar dengan perbandingan sama banyak. Sekam bakar yang membuat media tetap gembur sehingga akar muda gampang menembus dan air tidak menggenang.',
            ),
            p(
              'Ayak campurannya supaya tidak ada bongkahan. Media semai yang berbongkah membuat akar bibit tumbuh berbelok dan pertumbuhan jadi tidak rata.',
            ),
            p(
              'Pupuk kandang harus yang sudah matang: warnanya cokelat kehitaman, tidak terasa panas saat digenggam, dan tidak berbau menyengat. Kotoran segar akan membakar akar bibit.',
            ),
            tip(
              'Sterilkan sederhana',
              'Siram media dengan air mendidih lalu tutup terpal semalam, atau jemur tipis-tipis 2 sampai 3 hari. Ini menekan jamur penyebab rebah kecambah.',
            ),
          ],
          BALITSA,
        ),
        card(
          'Wadah semai dan tempat menaruhnya',
          [
            h('Tray, polybag kecil, atau gelas bekas'),
            p(
              'Tray semai 72 lubang paling praktis karena akar setiap bibit terpisah, jadi tidak putus saat dipindah. Polybag kecil ukuran 8 x 9 cm juga bisa. Gelas plastik bekas boleh, asal dilubangi bagian bawahnya.',
            ),
            p(
              'Isi wadah sampai penuh lalu ratakan, jangan dipadatkan. Tanam benih sedalam 0,5 cm saja, satu benih per lubang, lalu tutup tipis dengan media atau abu.',
            ),
            p(
              'Letakkan persemaian di tempat yang kena cahaya pagi tapi terlindung hujan deras dan panas terik siang. Paranet 50 sampai 70 persen atau naungan plastik bening sudah cukup.',
            ),
            keliru(
              'Sering keliru',
              'Menaruh persemaian langsung di atas tanah. Cacing, semut, dan jamur dari tanah naik ke media. Angkat setinggi kira-kira satu meter dengan rak atau meja bambu.',
            ),
          ],
          CYBEX,
        ),
        video('Praktik menyemai cabai rawit di polybag', '85kvFRELsP8', 'Tanam Menanam', 7),
        drill('Latihan · Media dan wadah semai', [
          ask(
            'Perbandingan umum media semai cabai adalah',
            ['Tanah : kompos : sekam bakar = 1 : 1 : 1', 'Tanah saja', 'Pasir : kompos = 3 : 1'],
            0,
            'Sekam bakar menjaga media tetap gembur, kompos menyediakan hara, tanah menahan air.',
          ),
          ask(
            'Kedalaman menanam benih cabai di media semai kira-kira',
            ['0,5 cm, ditutup tipis', '3 cm supaya aman', 'Diletakkan di permukaan tanpa ditutup'],
            0,
            'Terlalu dalam membuat kecambah kehabisan tenaga sebelum menembus permukaan.',
          ),
          ask(
            'Kenapa pupuk kandang untuk media semai harus yang sudah matang?',
            [
              'Supaya lebih murah',
              'Kotoran segar masih panas dan bisa membakar akar bibit',
              'Supaya tidak berat diangkat',
            ],
            1,
            'Bahan organik yang belum matang masih terurai dan mengeluarkan panas serta amonia di sekitar akar.',
          ),
        ]),
      ],
    },
    // ---------------------------------------------------------------- Unit 4
    {
      title: 'Unit 4 · Merawat Persemaian',
      lessons: [
        card(
          'Menyiram tanpa membuat bibit rebah',
          [
            h('Halus, pagi dan sore'),
            p(
              'Pakai sprayer atau gembor berlubang halus. Semprot sampai media lembap merata, bukan sampai air menggenang. Siram pagi sebelum jam 9 dan sore setelah jam 4.',
            ),
            p(
              'Cara memeriksanya sederhana: tekan permukaan media dengan jari. Kalau menempel sedikit di jari berarti pas. Kalau berair berarti kelebihan, kalau berdebu berarti kurang.',
            ),
            p(
              'Mulai hari ke-10, kenalkan bibit ke matahari pagi langsung selama 1 sampai 2 jam, lalu tambah sedikit demi sedikit tiap hari. Bibit yang dimanja di tempat teduh akan kaget dan layu begitu dipindah ke lahan terbuka.',
            ),
            tip(
              'Hujan langsung itu terlalu keras',
              'Butir hujan deras merobohkan bibit muda dan memercikkan spora jamur dari media ke daun. Beri naungan plastik di atas persemaian.',
            ),
          ],
          BALITSA,
        ),
        card(
          'Rebah kecambah dan masalah umum lain',
          [
            h('Bibit sehat kemarin, roboh hari ini'),
            p(
              'Rebah kecambah atau damping off disebabkan jamur tanah seperti Pythium dan Rhizoctonia. Cirinya khas: pangkal batang mengecil, berwarna cokelat kehitaman seperti tercekik, lalu bibit roboh padahal daunnya masih hijau.',
            ),
            p(
              'Pemicunya hampir selalu sama: media terlalu basah, terlalu padat, dan kurang sirkulasi udara. Tindakannya cabut dan buang bibit yang sakit beserta medianya, kurangi penyiraman, dan buka naungan lebih lebar di pagi hari.',
            ),
            p(
              'Masalah kedua yang sering muncul: bibit tumbuh tinggi kurus dengan batang pucat. Itu tanda kekurangan cahaya, bukan kekurangan pupuk. Pindahkan ke tempat yang lebih terang.',
            ),
            keliru(
              'Sering keliru',
              'Menambah pupuk saat bibit terlihat lemah. Di persemaian, penyebabnya lebih sering air dan cahaya. Pupuk susulan justru bisa memperparah pembusukan akar.',
            ),
          ],
          IPB,
        ),
        video(
          'Menyiapkan bibit supaya tidak stres dan mati',
          'obTbEYWq69s',
          'Mitra Bertani TV',
          10,
        ),
        drill('Latihan · Merawat persemaian', [
          ask(
            'Ciri khas serangan rebah kecambah (damping off) adalah',
            [
              'Daun menguning dari ujung',
              'Pangkal batang mengecil kehitaman lalu bibit roboh',
              'Daun berlubang-lubang',
            ],
            1,
            'Yang diserang jamur adalah pangkal batang di batas media, bukan daunnya.',
          ),
          ask(
            'Bibit tumbuh tinggi, kurus, dan pucat paling mungkin karena',
            ['Kekurangan cahaya', 'Kelebihan pupuk kandang', 'Terlalu sering dipindah'],
            0,
            'Bibit memanjang mencari cahaya. Gejala ini disebut etiolasi.',
          ),
          ask(
            'Kapan bibit mulai dikenalkan ke matahari pagi langsung?',
            [
              'Sejak hari pertama semai',
              'Sekitar hari ke-10, bertahap',
              'Sehari sebelum pindah tanam',
            ],
            1,
            'Pengerasan bertahap membuat bibit tidak kaget saat dipindah ke lahan terbuka.',
          ),
        ]),
      ],
      quiz: [
        ask(
          'Media semai sebaiknya disterilkan dengan cara',
          [
            'Disiram air mendidih lalu ditutup semalam, atau dijemur',
            'Dicampur garam dapur',
            'Direndam air kapur seminggu',
          ],
          0,
        ),
        ask(
          'Persemaian sebaiknya diletakkan',
          [
            'Langsung di atas tanah agar lembap',
            'Di rak setinggi sekitar satu meter dengan naungan',
            'Di dalam ruangan tertutup tanpa cahaya',
          ],
          1,
        ),
        ask(
          'Cara memeriksa kelembapan media semai yang benar',
          [
            'Ditekan dengan jari, media menempel sedikit',
            'Dilihat warnanya dari jauh',
            'Dituang air sampai menggenang',
          ],
          0,
        ),
        ask(
          'Tindakan pertama saat menemukan bibit terserang rebah kecambah',
          [
            'Menambah pupuk cair',
            'Mencabut dan membuang bibit sakit beserta medianya, lalu mengurangi siraman',
            'Menyiram lebih sering agar segar',
          ],
          1,
        ),
        ask(
          'Satu benih per lubang tanam bertujuan',
          [
            'Menghemat benih dan menghindari akar saling berebut',
            'Mempercepat kecambah',
            'Membuat batang lebih besar',
          ],
          0,
        ),
      ],
    },
    // ---------------------------------------------------------------- Unit 5
    {
      title: 'Unit 5 · Menyiapkan Rumah Tetap',
      lessons: [
        card(
          'Polybag dan media tanam permanen',
          [
            h('Ukuran polybag menentukan besar tanaman'),
            p(
              'Pakai polybag minimal 30 x 30 cm, lebih baik 35 x 35 cm, yang memuat sekitar 5 sampai 7 kg media. Polybag kecil membuat akar cepat memenuhi ruang, tanaman kerdil, dan media cepat kering saat kemarau.',
            ),
            p(
              'Campuran media tanam: tanah, pupuk kandang matang, dan sekam bakar dengan perbandingan 2 : 1 : 1. Lubangi bagian bawah dan samping polybag agar air tidak menggenang di dasar.',
            ),
            p(
              'Kalau tanahnya masam, tambahkan kapur dolomit sekitar satu genggam per polybag dan aduk rata. Cabai tumbuh paling baik pada pH 6 sampai 7.',
            ),
            tip(
              'Diamkan satu minggu',
              'Isi polybag seminggu sebelum pindah tanam, siram, lalu biarkan. Media jadi stabil dan sisa panas dari pupuk kandang sudah hilang saat bibit masuk.',
            ),
          ],
          BALITSA,
        ),
        card(
          'Kalau menanam di lahan: bedengan dan mulsa',
          [
            h('Ukuran bedengan yang aman dari genangan'),
            p(
              'Bedengan dibuat selebar 100 sampai 120 cm dengan tinggi 30 sampai 40 cm di musim kemarau, dan 40 sampai 50 cm di musim hujan. Parit antar bedengan 50 sampai 60 cm supaya air punya jalan keluar.',
            ),
            p(
              'Taburkan pupuk kandang matang 1 sampai 2 kg per meter persegi dan kapur dolomit bila pH di bawah 6, aduk rata, lalu diamkan 1 sampai 2 minggu sebelum ditutup mulsa.',
            ),
            p(
              'Mulsa plastik hitam perak dipasang dengan sisi perak menghadap ke atas. Sisi perak memantulkan cahaya ke bawah daun sehingga kutu kebul dan trips enggan hinggap, sedangkan sisi hitam di bawah menahan gulma.',
            ),
            p(
              'Pasang mulsa saat matahari terik supaya plastiknya melar dan bisa ditarik kencang. Jarak lubang tanam 50 sampai 60 cm dalam barisan dan 60 sampai 70 cm antar barisan, dibuat berselang-seling.',
            ),
            keliru(
              'Sering keliru',
              'Memasang mulsa dengan sisi hitam di atas karena kelihatan lebih rapi. Panas yang terserap justru memanggang perakaran dan manfaat pemantulan cahayanya hilang.',
            ),
          ],
          CYBEX,
        ),
        video('Membuat bedengan dan memasang mulsa', 'RS2vUdSq6tY', 'Agropreneur Indonesia', 9),
        drill('Latihan · Menyiapkan lahan dan polybag', [
          ask(
            'Sisi mulsa plastik yang menghadap ke atas adalah',
            ['Sisi hitam', 'Sisi perak', 'Bebas, tidak berpengaruh'],
            1,
            'Sisi perak memantulkan cahaya ke bawah daun sehingga hama pengisap enggan hinggap.',
          ),
          ask(
            'Tinggi bedengan cabai di musim hujan sebaiknya',
            ['10 sampai 15 cm', '40 sampai 50 cm', 'Rata dengan tanah'],
            1,
            'Bedengan tinggi menjauhkan perakaran dari air yang menggenang, penyebab utama layu di musim hujan.',
          ),
          ask(
            'Ukuran polybag yang disarankan untuk satu tanaman cabai adalah',
            ['15 x 15 cm', '20 x 20 cm', '30 x 30 cm atau lebih besar'],
            2,
            'Polybag kecil membuat akar terkurung, tanaman kerdil, dan media cepat kering.',
          ),
        ]),
      ],
    },
    // ---------------------------------------------------------------- Unit 6
    {
      title: 'Unit 6 · Pindah Tanam',
      lessons: [
        card(
          'Tanda bibit siap dipindah',
          [
            h('Umur dan daun, bukan tinggi'),
            p(
              'Bibit siap pindah pada umur 21 sampai 30 hari setelah semai, saat sudah memiliki 4 sampai 5 helai daun sejati dan tinggi sekitar 10 sampai 12 cm. Batangnya sudah agak keras, tidak lemas seperti kecambah.',
            ),
            p(
              'Jangan menunggu terlalu tua. Bibit yang lewat 35 hari di wadah kecil akarnya sudah melingkar di dasar wadah, dan tanaman itu akan tertinggal pertumbuhannya sepanjang musim.',
            ),
            keliru(
              'Sering keliru',
              'Memilih bibit paling tinggi. Bibit tinggi tapi kurus lebih rapuh daripada bibit pendek berbatang gemuk dengan daun tebal.',
            ),
          ],
          BALITSA,
        ),
        card(
          'Cara memindahkan supaya bibit tidak stres',
          [
            h('Sore hari, akar utuh, langsung disiram'),
            p(
              'Pindahkan setelah jam 4 sore atau sebelum jam 8 pagi. Matahari siang membuat bibit yang akarnya baru terganggu kehilangan air lebih cepat daripada yang bisa diserapnya.',
            ),
            p(
              'Siram persemaian sampai basah setengah jam sebelum bongkar. Media yang lembap akan menggumpal dan menempel di akar, jadi akar tidak telanjang.',
            ),
            p(
              'Robek atau tekan wadahnya, jangan menarik batang bibit. Buat lubang seukuran gumpalan media, masukkan sampai sebatas leher akar, padatkan pelan di sekelilingnya, lalu siram secukupnya.',
            ),
            p(
              'Kalau dua hari berikutnya panas terik, beri naungan daun kelapa atau plastik selama 2 sampai 3 hari. Setelah itu buka penuh.',
            ),
            tip(
              'Sisakan bibit cadangan',
              'Simpan 10 persen bibit di persemaian. Minggu pertama biasanya ada satu dua tanaman yang mati dan perlu disulam dengan bibit seumur.',
            ),
          ],
          CYBEX,
        ),
        video(
          'Pindah tanam cabai dari awal sampai tumbuh',
          'KG4QYLK2REg',
          'HERI PETANI INDONESIA',
          13,
        ),
        drill('Latihan · Pindah tanam', [
          ask(
            'Bibit cabai siap dipindah saat memiliki',
            [
              '2 helai daun kecambah',
              '4 sampai 5 helai daun sejati, umur 21 sampai 30 hari',
              '10 helai daun, umur 45 hari',
            ],
            1,
            'Terlalu muda bibit belum kuat, terlalu tua akarnya sudah melingkar di wadah.',
          ),
          ask(
            'Waktu terbaik memindahkan bibit ke polybag atau bedengan',
            [
              'Siang saat matahari terik',
              'Sore setelah jam 4 atau pagi sebelum jam 8',
              'Tengah malam',
            ],
            1,
            'Menghindari penguapan besar saat akar belum bisa menyerap air dengan normal.',
          ),
          ask(
            'Kenapa persemaian disiram sebelum bibit dibongkar?',
            [
              'Supaya media menggumpal dan akar tidak telanjang',
              'Supaya bibit lebih berat',
              'Supaya hama keluar dari media',
            ],
            0,
            'Akar yang terbuka dan putus adalah penyebab utama bibit layu berhari-hari setelah pindah.',
          ),
        ]),
      ],
      quiz: [
        ask(
          'Perbandingan media tanam dalam polybag yang disarankan',
          [
            'Tanah : pupuk kandang : sekam bakar = 2 : 1 : 1',
            'Pasir : tanah = 1 : 1',
            'Pupuk kandang saja',
          ],
          0,
        ),
        ask(
          'Jarak tanam cabai di bedengan bermulsa umumnya',
          [
            '20 x 20 cm',
            '50 sampai 60 cm dalam baris, 60 sampai 70 cm antar baris',
            '150 x 150 cm',
          ],
          1,
        ),
        ask(
          'Bibit yang sudah lewat umur di wadah semai bermasalah karena',
          [
            'Terlalu banyak daun',
            'Akarnya melingkar di dasar wadah sehingga pertumbuhannya tertinggal',
            'Warnanya terlalu hijau',
          ],
          1,
        ),
        ask(
          'Setelah pindah tanam saat cuaca terik, tindakan yang tepat adalah',
          ['Memberi naungan 2 sampai 3 hari', 'Menyemprot pestisida', 'Memangkas semua daun'],
          0,
        ),
        ask(
          'pH tanah yang paling cocok untuk cabai adalah',
          ['4 sampai 5', '6 sampai 7', '8 sampai 9'],
          1,
        ),
      ],
    },
    // ---------------------------------------------------------------- Unit 7
    {
      title: 'Unit 7 · Minggu Pertama Setelah Tanam',
      lessons: [
        card(
          'Tujuh hari pertama menentukan sisanya',
          [
            h('Yang dikerjakan tiap hari'),
            p(
              'Siram pagi dan sore secukupnya, jaga media tetap lembap tapi tidak becek. Tanaman yang baru pindah belum punya akar serabut baru, jadi belum bisa mencari air sendiri.',
            ),
            p(
              'Periksa setiap tanaman. Yang mati atau tidak bangkit setelah tiga hari, ganti dengan bibit cadangan seumur. Ini disebut penyulaman dan paling baik dilakukan sebelum hari ke-7 supaya pertumbuhannya tetap seragam.',
            ),
            p(
              'Layu ringan di siang hari yang pulih lagi menjelang sore itu normal pada hari pertama sampai ketiga. Yang tidak normal adalah layu yang tidak pulih sampai pagi berikutnya.',
            ),
            keliru(
              'Sering keliru',
              'Memupuk di hari pertama setelah tanam. Akar yang masih luka justru terbakar. Pupuk susulan pertama menunggu tanaman terlihat segar, sekitar 7 sampai 10 hari setelah tanam.',
            ),
          ],
          BALITSA,
        ),
        card(
          'Ajir dan pupuk susulan pertama',
          [
            h('Pasang ajir sebelum akar melebar'),
            p(
              'Pasang ajir bambu setinggi 100 sampai 125 cm saat tanaman berumur 7 sampai 14 hari setelah tanam. Menancapkan ajir setelah tanaman besar berisiko merobek akar yang sudah menyebar.',
            ),
            p(
              'Tancapkan ajir sekitar 5 cm dari batang. Ikat batang ke ajir dengan tali membentuk angka delapan supaya batang tidak tercekik saat membesar.',
            ),
            p(
              'Pupuk susulan pertama diberikan 7 sampai 10 hari setelah tanam, dominan nitrogen. Bisa berupa kocoran NPK sekitar 5 gram per tanaman, atau 2 kg NPK dilarutkan dalam 200 liter air lalu disiram 200 ml per tanaman.',
            ),
            tip(
              'Kocor pagi atau sore',
              'Sebelum jam 9 pagi atau setelah jam 4 sore. Menyiram larutan pupuk saat terik membuat airnya menguap dan konsentrasi pupuk di sekitar akar naik.',
            ),
          ],
          CYBEX,
        ),
        video('Merawat cabai muda supaya tumbuh subur', 'FP0qCc2AzCc', 'Mitra Bertani TV', 12),
        drill('Latihan · Minggu pertama', [
          ask(
            'Penyulaman tanaman yang mati sebaiknya dilakukan',
            [
              'Sebelum hari ke-7 setelah tanam',
              'Setelah tanaman lain berbuah',
              'Tidak perlu disulam',
            ],
            0,
            'Semakin lambat disulam, semakin jauh tertinggal tanaman penggantinya dari yang lain.',
          ),
          ask(
            'Ajir dipasang saat tanaman berumur',
            ['7 sampai 14 hari setelah tanam', '2 bulan setelah tanam', 'Saat panen pertama'],
            0,
            'Dipasang selagi perakaran belum melebar, supaya tidak merobek akar.',
          ),
          ask(
            'Kapan pupuk susulan pertama diberikan setelah pindah tanam?',
            [
              'Hari yang sama dengan pindah tanam',
              '7 sampai 10 hari setelah tanam',
              '30 hari setelah tanam',
            ],
            1,
            'Akar yang masih luka akan terbakar kalau langsung diberi pupuk.',
          ),
        ]),
      ],
    },
  ],
  finalTest: [
    ask(
      'Media semai cabai yang baik dicampur dengan perbandingan',
      ['Tanah : kompos : sekam bakar = 1 : 1 : 1', 'Tanah saja', 'Pasir : sekam = 2 : 1'],
      0,
    ),
    ask(
      'Benih yang mengapung saat uji rendam menandakan',
      ['Benih paling baik', 'Benih kosong atau rusak', 'Benih siap tumbuh'],
      1,
    ),
    ask(
      'Rebah kecambah pada persemaian disebabkan oleh',
      [
        'Jamur tanah pada kondisi terlalu basah',
        'Kekurangan pupuk nitrogen',
        'Terlalu banyak cahaya',
      ],
      0,
    ),
    ask(
      'Bibit siap pindah tanam pada umur',
      ['7 sampai 10 hari', '21 sampai 30 hari', '50 sampai 60 hari'],
      1,
    ),
    ask(
      'Sisi perak pada mulsa plastik menghadap ke atas karena',
      [
        'Lebih tahan panas',
        'Memantulkan cahaya sehingga hama pengisap enggan hinggap',
        'Warnanya lebih menarik',
      ],
      1,
    ),
    ask(
      'Waktu paling tepat memindahkan bibit ke lahan',
      ['Sore hari atau pagi sebelum jam 8', 'Siang hari saat terik', 'Saat hujan deras'],
      0,
    ),
    ask(
      'Ukuran polybag minimal untuk satu tanaman cabai',
      ['15 x 15 cm', '30 x 30 cm', '10 x 10 cm'],
      1,
    ),
    ask(
      'Pupuk susulan pertama setelah pindah tanam diberikan pada',
      ['Hari pertama', '7 sampai 10 hari setelah tanam', 'Setelah panen pertama'],
      1,
    ),
    ask(
      'Ikatan batang ke ajir dibuat membentuk angka delapan supaya',
      ['Terlihat rapi', 'Batang tidak tercekik saat membesar', 'Tali lebih hemat'],
      1,
    ),
    ask(
      'Layu ringan di siang hari pada 1 sampai 3 hari setelah pindah tanam',
      ['Normal, asal pulih menjelang sore', 'Selalu tanda penyakit layu', 'Tanda kelebihan pupuk'],
      0,
    ),
  ],
};
