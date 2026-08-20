import { ask, card, drill, h, keliru, p, tip, video, LevelSeed } from './dsl';

const DEMAK = 'Dinas Pertanian dan Pangan Kabupaten Demak, Teknik Budidaya Tanaman Terong';
const CYBEX = 'Cybex Kementan, Materi Penyuluhan Budidaya Terong';
const BALITSA = 'Balitsa, Petunjuk Teknis Budidaya Terong';

export const terongT1: LevelSeed = {
  commodity: 'TERONG',
  code: 'T1',
  title: 'Terong dari Semai ke Panen',
  description:
    'Satu musim penuh terong ungu: menyiapkan lahan, menyemai, merawat, menghadapi hama, sampai panen berulang.',
  estimatedMinutes: 95,
  order: 1,
  mapX: 90,
  mapY: 600,
  shapeVariant: 0,
  units: [
    // ---------------------------------------------------------------- Unit 1
    {
      title: 'Unit 1 · Kenal Terong & Siapkan Lahan',
      lessons: [
        card(
          'Kenapa terong lebih sabar daripada cabai',
          [
            h('Tanaman yang panjang umur'),
            p(
              'Terong mulai dipanen pada umur sekitar 3 sampai 4 bulan setelah tanam, lalu terus berbuah sampai tanaman berumur 5 sampai 6 bulan. Artinya satu kali tanam memberi panen berkali-kali selama beberapa bulan.',
            ),
            p(
              'Terong lebih toleran terhadap tanah yang kurang subur dibanding cabai, tapi tetap tidak tahan genangan. Perakarannya lebih dalam, jadi tanaman ini lebih tahan kering setelah dewasa.',
            ),
            p(
              'Untuk pekarangan, 20 polybag ukuran 35 x 35 cm sudah cukup memberi panen rutin untuk kebutuhan dapur satu keluarga.',
            ),
            tip(
              'Satu keluarga Solanaceae',
              'Terong, cabai, tomat, dan kentang satu keluarga. Hama dan penyakitnya banyak yang sama, jadi jangan menanamnya bergantian di petak yang sama.',
            ),
          ],
          DEMAK,
        ),
        card(
          'Menyiapkan bedengan dan media tanam',
          [
            h('Ukuran dan jarak'),
            p(
              'Olah tanah sedalam sekitar 30 cm, bersihkan gulma dan kerikil. Buat bedengan lebar 100 sampai 120 cm dengan tinggi 30 sampai 40 cm, parit 50 cm.',
            ),
            p(
              'Taburkan pupuk kandang matang 1 sampai 2 kg per meter persegi. Bila pH tanah di bawah 6, tambahkan kapur dolomit, aduk rata, lalu diamkan 1 sampai 2 minggu.',
            ),
            p(
              'Jarak tanam terong lebih lebar daripada cabai: sekitar 60 x 70 cm. Tajuk terong melebar, dan jarak yang terlalu rapat membuat kebun lembap sehingga penyakit gampang menyebar.',
            ),
            p(
              'Kalau memakai polybag, campur tanah, pupuk kandang matang, dan sekam bakar dengan perbandingan 2 : 1 : 1 dalam polybag minimal 35 x 35 cm.',
            ),
            keliru(
              'Sering keliru',
              'Menanam terong sepadat cabai supaya muat banyak. Yang didapat justru tanaman saling menaungi, bunga sedikit, dan penyakit jamur cepat menyebar.',
            ),
          ],
          CYBEX,
        ),
        video('Trik menanam terong dari awal', 'Gx06lD71yho', 'Mitra Bertani TV', 10),
        drill('Latihan · Mengenal terong dan lahan', [
          ask(
            'Jarak tanam terong yang dianjurkan sekitar',
            ['30 x 30 cm', '60 x 70 cm', '150 x 150 cm'],
            1,
            'Tajuk terong melebar, jadi butuh ruang lebih lapang daripada cabai.',
          ),
          ask(
            'Terong sebaiknya tidak ditanam bergantian dengan',
            ['Cabai, tomat, dan kentang', 'Padi', 'Jagung'],
            0,
            'Semua satu keluarga Solanaceae, sehingga berbagi hama dan penyakit tanah yang sama.',
          ),
          ask(
            'Terong umumnya mulai dipanen pada umur',
            ['1 bulan setelah tanam', '3 sampai 4 bulan setelah tanam', '1 tahun setelah tanam'],
            1,
            'Setelah itu panen berlanjut sampai tanaman berumur 5 sampai 6 bulan.',
          ),
        ]),
      ],
    },
    // ---------------------------------------------------------------- Unit 2
    {
      title: 'Unit 2 · Semai & Pindah Tanam',
      lessons: [
        card(
          'Menyemai benih terong',
          [
            h('Rendam air hangat dulu'),
            p(
              'Rendam benih terong dalam air hangat sekitar satu jam sebelum disemai. Perlakuan ini melunakkan kulit benih yang cukup keras sehingga perkecambahan lebih serempak.',
            ),
            p(
              'Semai di tray atau polybag kecil berisi campuran tanah, kompos, dan sekam bakar 1 : 1 : 1 yang sudah diayak. Tanam sedalam sekitar 1 cm, satu benih per lubang, tutup tipis.',
            ),
            p(
              'Letakkan di tempat teduh dengan cahaya pagi. Siram halus pagi dan sore. Benih terong berkecambah sekitar 7 sampai 10 hari, sedikit lebih lambat daripada cabai.',
            ),
            tip(
              'Jangan tanam terlalu dalam',
              'Benih yang terkubur lebih dari 2 cm sering kehabisan tenaga sebelum menembus permukaan.',
            ),
          ],
          BALITSA,
        ),
        card(
          'Memindahkan bibit ke lahan',
          [
            h('Umur 25 sampai 35 hari'),
            p(
              'Bibit terong siap pindah pada umur 25 sampai 35 hari setelah semai, saat sudah punya 4 sampai 5 helai daun sejati dan batangnya kokoh.',
            ),
            p(
              'Pindahkan sore hari. Siram persemaian dulu supaya media menggumpal di akar. Tanam sebatas leher akar, padatkan pelan, lalu siram.',
            ),
            p(
              'Beri naungan 2 sampai 3 hari kalau cuaca terik. Siapkan bibit cadangan untuk menyulam tanaman yang mati pada minggu pertama.',
            ),
            keliru(
              'Sering keliru',
              'Menanam terlalu dalam sampai sebagian batang terbenam. Batang yang terkubur lembap terus dan gampang membusuk di pangkalnya.',
            ),
          ],
          DEMAK,
        ),
        video('Menanam terong di polybag dari awal sampai panen', '8gJ_66E7jfE', 'Man Chanel', 11),
        drill('Latihan · Semai dan pindah tanam', [
          ask(
            'Benih terong direndam air hangat sebelum semai supaya',
            [
              'Kulit benih melunak dan perkecambahan serempak',
              'Benih menjadi lebih besar',
              'Benih tidak dimakan semut',
            ],
            0,
            'Kulit benih terong cukup keras, perendaman mempercepat penyerapan air.',
          ),
          ask(
            'Bibit terong siap dipindah pada umur',
            ['10 hari', '25 sampai 35 hari', '60 hari'],
            1,
            'Pada umur itu bibit sudah punya 4 sampai 5 daun sejati dan batang yang kokoh.',
          ),
          ask(
            'Menanam bibit terlalu dalam sampai batang terbenam berisiko',
            ['Pangkal batang membusuk', 'Buah menjadi pahit', 'Akar tidak tumbuh sama sekali'],
            0,
            'Batang yang terus lembap adalah tempat masuk jamur dan bakteri pembusuk.',
          ),
        ]),
      ],
      quiz: [
        ask(
          'Benih terong umumnya berkecambah dalam',
          ['1 sampai 2 hari', '7 sampai 10 hari', '30 hari'],
          1,
        ),
        ask(
          'Tinggi bedengan terong yang dianjurkan',
          ['Rata tanah', '30 sampai 40 cm', '100 cm'],
          1,
        ),
        ask(
          'Media tanam polybag terong dicampur dengan perbandingan',
          ['Tanah : pupuk kandang : sekam bakar = 2 : 1 : 1', 'Pasir saja', 'Pupuk kandang saja'],
          0,
        ),
        ask(
          'Waktu terbaik memindahkan bibit terong',
          ['Sore hari', 'Siang bolong', 'Saat hujan lebat'],
          0,
        ),
        ask(
          'Terong termasuk keluarga tanaman',
          [
            'Solanaceae, sekeluarga dengan cabai dan tomat',
            'Poaceae, sekeluarga dengan padi',
            'Fabaceae, sekeluarga dengan kacang',
          ],
          0,
        ),
      ],
    },
    // ---------------------------------------------------------------- Unit 3
    {
      title: 'Unit 3 · Perawatan & Pemupukan',
      lessons: [
        card(
          'Pupuk susulan dan penyiraman',
          [
            h('Beri makan sesuai fase'),
            p(
              'Pupuk susulan pertama diberikan sekitar 10 sampai 14 hari setelah tanam dengan pupuk yang dominan nitrogen untuk membentuk daun dan cabang.',
            ),
            p(
              'Menjelang berbunga, sekitar umur 30 sampai 40 hari, geser ke pupuk dengan fosfor dan kalium lebih tinggi. Ulangi setiap 2 minggu selama masa panen, karena terong terus berbuah dan terus mengambil hara.',
            ),
            p(
              'Siram dua kali sehari pada musim kemarau, pagi dan sore. Terong berbuah besar dan berair, jadi kekurangan air langsung terlihat pada ukuran buah.',
            ),
            tip(
              'Tambahkan kalsium bila ujung buah membusuk',
              'Busuk ujung buah biasanya berkaitan dengan kekurangan kalsium yang diperparah penyiraman yang tidak teratur.',
            ),
          ],
          CYBEX,
        ),
        card(
          'Perempelan, penopang, dan kebersihan kebun',
          [
            h('Yang dibuang, yang ditopang'),
            p(
              'Buang tunas yang tumbuh di bawah percabangan utama dan daun-daun tua di bagian bawah yang sudah menguning. Bagian bawah yang terbuka membuat sirkulasi udara lancar dan penyakit sulit menyebar.',
            ),
            p(
              'Terong yang sedang penuh buah berat sekali. Pasang ajir bambu dan ikat batang utama secara berkala, atau gunakan tali lanjaran di kanan kiri barisan.',
            ),
            p(
              'Bersihkan gulma di sekitar bedengan. Selain berebut hara, gulma adalah tempat berlindung kutu kebul dan hama pengisap lain sebelum pindah ke terong.',
            ),
            keliru(
              'Sering keliru',
              'Membiarkan buah yang busuk atau bekas serangan tetap menggantung. Buah itu menghabiskan energi tanaman dan menjadi sumber penularan.',
            ),
          ],
          DEMAK,
        ),
        video('Cara pemupukan terong agar berbuah lebat', 'XPn3F433z6I', 'Pupuk Lahan', 10),
        drill('Latihan · Perawatan terong', [
          ask(
            'Menjelang berbunga, pupuk untuk terong digeser ke',
            ['Nitrogen lebih tinggi', 'Fosfor dan kalium lebih tinggi', 'Kapur dolomit'],
            1,
            'Fosfor dan kalium menopang pembentukan bunga dan pengisian buah.',
          ),
          ask(
            'Daun tua di bagian bawah dibuang supaya',
            [
              'Sirkulasi udara lancar dan penyakit sulit menyebar',
              'Tanaman terlihat rapi saja',
              'Buah lebih cepat matang',
            ],
            0,
            'Bagian bawah yang rimbun dan lembap adalah tempat jamur berkembang.',
          ),
          ask(
            'Busuk pada ujung buah terong paling sering berkaitan dengan',
            [
              'Kekurangan kalsium dan penyiraman tidak teratur',
              'Kelebihan cahaya',
              'Terlalu sering dipanen',
            ],
            0,
            'Pasokan kalsium ke buah terganggu ketika penyerapan air naik turun ekstrem.',
          ),
        ]),
      ],
    },
    // ---------------------------------------------------------------- Unit 4
    {
      title: 'Unit 4 · Hama & Penyakit Terong',
      lessons: [
        card(
          'Kutu kebul, ulat buah, dan kumbang daun',
          [
            h('Tiga yang paling sering datang'),
            p(
              'Kutu kebul adalah serangga putih kecil yang beterbangan saat daun disentuh. Selain mengisap cairan daun, kutu kebul menularkan virus yang membuat daun menguning dan tanaman kerdil. Kendalikan dengan perangkap kuning berperekat, mulsa perak, dan pembersihan gulma.',
            ),
            p(
              'Ulat buah masuk lewat pangkal buah dan menggerek ke dalam. Buah yang terlihat mulus dari luar bisa berlubang di dalam. Petik dan musnahkan buah terserang, jangan dibuang di sekitar bedengan.',
            ),
            p(
              'Kumbang daun meninggalkan bekas gerigitan berupa lubang-lubang kecil rapat pada daun. Serangan ringan bisa ditoleransi, kumbangnya diambil manual pada pagi hari saat gerakannya masih lambat.',
            ),
            tip(
              'Musuh alami itu gratis',
              'Kepik, laba-laba, dan jamur Beauveria bassiana menekan populasi hama. Penyemprotan berlebihan justru membunuh mereka lebih dulu.',
            ),
          ],
          'Cybex Kementan, Hama Kutu Kebul pada Tanaman Terong',
        ),
        card(
          'Layu dan virus: yang tidak bisa diobati',
          [
            h('Pencegahan adalah pengobatannya'),
            p(
              'Layu bakteri dan layu fusarium menyerang terong sama seperti pada cabai. Tanaman layu tanpa penyebab yang jelas, dan tidak ada obat yang menyembuhkan. Cabut tanaman sakit beserta tanah di sekitarnya.',
            ),
            p(
              'Kunci pencegahannya rotasi tanaman: jangan menanam terong setelah cabai, tomat, atau kentang di petak yang sama. Beri jeda dengan padi atau jagung minimal satu musim.',
            ),
            p(
              'Untuk virus yang ditularkan kutu kebul, tindakannya sama seperti pada cabai: tekan populasi kutu kebul sejak persemaian, pakai mulsa perak, dan cabut tanaman yang bergejala berat.',
            ),
            keliru(
              'Sering keliru',
              'Menambah pupuk pada tanaman yang layu berat dengan harapan pulih. Pembuluh yang sudah tersumbat patogen tidak bisa lagi mengangkut apa pun.',
            ),
          ],
          BALITSA,
        ),
        video('Menanam terong tanpa layu dan virus kuning', 'ksbS5w9Ue8k', 'Mitra Bertani TV', 12),
        drill('Latihan · Hama dan penyakit terong', [
          ask(
            'Kutu kebul berbahaya terutama karena',
            ['Menularkan virus ke tanaman', 'Memakan akar', 'Merusak buah dari dalam'],
            0,
            'Kerusakan langsung dari isapannya kalah besar dibanding virus yang dibawanya.',
          ),
          ask(
            'Buah terong yang terserang ulat sebaiknya',
            [
              'Dipetik dan dimusnahkan jauh dari kebun',
              'Dibiarkan di pohon',
              'Dibuang di parit bedengan',
            ],
            0,
            'Larva yang tertinggal di sekitar kebun akan melanjutkan siklusnya.',
          ),
          ask(
            'Rotasi tanaman untuk mencegah layu dilakukan dengan menanam',
            ['Padi atau jagung minimal satu musim', 'Tomat setelah terong', 'Cabai setelah terong'],
            0,
            'Tanaman satu keluarga menjadi inang bagi patogen tanah yang sama.',
          ),
        ]),
      ],
      quiz: [
        ask(
          'Perangkap kuning berperekat efektif untuk hama',
          ['Kutu kebul dan hama terbang lain', 'Ulat tanah', 'Tikus'],
          0,
        ),
        ask(
          'Layu bakteri pada terong ditangani dengan',
          [
            'Mencabut tanaman sakit dan rotasi tanaman',
            'Menyemprot pupuk daun',
            'Menambah penyiraman',
          ],
          0,
        ),
        ask(
          'Pupuk susulan pertama terong diberikan sekitar',
          ['10 sampai 14 hari setelah tanam', 'Hari pertama tanam', '2 bulan setelah tanam'],
          0,
        ),
        ask(
          'Kumbang daun meninggalkan gejala berupa',
          ['Lubang-lubang kecil rapat pada daun', 'Daun menguning merata', 'Batang membusuk'],
          0,
        ),
        ask(
          'Penyemprotan pestisida berlebihan merugikan karena',
          ['Membunuh musuh alami hama', 'Membuat buah lebih kecil', 'Menaikkan pH tanah'],
          0,
        ),
      ],
    },
    // ---------------------------------------------------------------- Unit 5
    {
      title: 'Unit 5 · Panen & Pasca Panen',
      lessons: [
        card(
          'Memanen terong pada umur yang tepat',
          [
            h('Muda lebih laku daripada tua'),
            p(
              'Terong dipanen saat buah sudah mencapai ukuran normal varietasnya tapi masih muda: kulitnya mengilap, warnanya cerah, dan daging buahnya masih padat saat ditekan.',
            ),
            p(
              'Buah yang telanjur tua kulitnya kusam, bijinya mengeras, dan rasanya pahit. Selain harganya turun, buah tua yang dibiarkan di pohon menahan pembentukan bunga baru.',
            ),
            p(
              'Panen dengan memotong tangkai buah memakai gunting atau pisau, sisakan sedikit tangkai pada buah. Menarik buah dengan tangan sering mematahkan cabang.',
            ),
            p(
              'Panen berulang setiap 3 sampai 7 hari. Semakin rutin dipanen, semakin lama tanaman produktif.',
            ),
            tip(
              'Panen pagi hari',
              'Buah yang dipetik pagi lebih segar dan tidak cepat layu selama pengangkutan.',
            ),
          ],
          DEMAK,
        ),
        card(
          'Menjaga mutu setelah dipetik',
          [
            h('Sortasi dan pengemasan'),
            p(
              'Pisahkan buah yang mulus dari yang tergores, bengkok, atau bekas serangan hama. Buah bergejala penyakit disingkirkan dan tidak dicampur ke dalam keranjang jual.',
            ),
            p(
              'Tumpuk terong maksimal beberapa lapis dalam keranjang berlubang. Terong mudah memar, dan memar berubah menjadi bercak cokelat dalam sehari.',
            ),
            p(
              'Simpan di tempat teduh dan berangin. Terong tidak tahan disimpan lama, jadi rencanakan penjualan pada hari yang sama dengan panen bila memungkinkan.',
            ),
            keliru(
              'Sering keliru',
              'Menumpuk terong dalam karung tertutup di bawah matahari sambil menunggu pembeli. Beberapa jam saja sudah cukup membuat buah layu dan memar.',
            ),
          ],
          CYBEX,
        ),
        video('Menanam terong sampai masa panen', 'L-K9A-q04KM', 'BOS TERONG CHANNEL', 13),
        drill('Latihan · Panen terong', [
          ask(
            'Terong dipanen saat',
            [
              'Kulit mengilap dan daging masih padat',
              'Kulit kusam dan biji mengeras',
              'Buah mulai keriput',
            ],
            0,
            'Buah muda mengilap adalah mutu terbaik untuk dijual maupun dimasak.',
          ),
          ask(
            'Cara memanen terong yang benar',
            [
              'Memotong tangkai dengan gunting atau pisau',
              'Menarik buah dengan tangan',
              'Menggoyang batang sampai buah jatuh',
            ],
            0,
            'Menarik buah sering mematahkan cabang produktif.',
          ),
          ask(
            'Interval panen terong umumnya',
            ['Setiap 3 sampai 7 hari', 'Sekali sebulan', 'Sekali di akhir musim'],
            0,
            'Panen rutin merangsang tanaman terus membentuk bunga dan buah baru.',
          ),
        ]),
      ],
    },
  ],
  finalTest: [
    ask('Jarak tanam terong yang dianjurkan', ['30 x 30 cm', '60 x 70 cm', '20 x 20 cm'], 1),
    ask(
      'Benih terong direndam air hangat sebelum semai untuk',
      ['Melunakkan kulit benih', 'Menambah berat benih', 'Mengusir hama'],
      0,
    ),
    ask('Bibit terong dipindah ke lahan pada umur', ['10 hari', '25 sampai 35 hari', '60 hari'], 1),
    ask(
      'Setelah tanaman berbunga, pupuk yang diutamakan adalah',
      ['Fosfor dan kalium', 'Nitrogen saja', 'Kapur'],
      0,
    ),
    ask(
      'Kutu kebul dikendalikan antara lain dengan',
      [
        'Perangkap kuning berperekat dan mulsa perak',
        'Menyiram lebih banyak',
        'Memangkas semua buah',
      ],
      0,
    ),
    ask(
      'Busuk ujung buah pada terong berkaitan dengan',
      [
        'Kekurangan kalsium dan penyiraman tidak teratur',
        'Kelebihan nitrogen di persemaian',
        'Terlalu banyak cahaya',
      ],
      0,
    ),
    ask(
      'Terong sebaiknya tidak ditanam setelah',
      ['Cabai, tomat, atau kentang', 'Padi', 'Jagung'],
      0,
    ),
    ask(
      'Ciri terong siap panen adalah',
      ['Kulit mengilap, daging padat', 'Kulit kusam, biji keras', 'Buah sudah retak'],
      0,
    ),
    ask(
      'Terong dipanen dengan cara',
      ['Memotong tangkai', 'Ditarik dengan tangan', 'Dipatahkan cabangnya'],
      0,
    ),
    ask(
      'Terong mudah rusak setelah panen karena',
      ['Gampang memar dan tidak tahan disimpan lama', 'Terlalu keras', 'Kulitnya tebal sekali'],
      0,
    ),
  ],
};
