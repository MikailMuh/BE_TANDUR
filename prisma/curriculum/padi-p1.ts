import { ask, card, drill, h, keliru, p, tip, video, LevelSeed } from './dsl';

const BSIP = 'BSIP Kementan, Pengairan Berselang pada Budidaya Padi Sawah (SNI 8969:2021)';
const CYBEX = 'Cybex Kementan, Budidaya Padi Sistem Tanam Jajar Legowo';
const PUSTAKA = 'Pustaka Kementan, Pengendalian Wereng Batang Cokelat dan Hama Tikus pada Padi';
const DEMAK = 'Dinas Pertanian dan Pangan Kabupaten Demak, Sistem Tanam Jajar Legowo';

export const padiP1: LevelSeed = {
  commodity: 'PADI',
  code: 'P1',
  title: 'Padi Sawah Satu Musim',
  description:
    'Menyusuri satu musim tanam padi: olah lahan, persemaian, tanam jajar legowo, air, pupuk, hama, sampai panen.',
  estimatedMinutes: 100,
  order: 1,
  mapX: 100,
  mapY: 580,
  shapeVariant: 3,
  units: [
    // ---------------------------------------------------------------- Unit 1
    {
      title: 'Unit 1 · Olah Lahan & Persemaian',
      lessons: [
        card(
          'Memilih varietas dan menyiapkan benih',
          [
            h('Varietas menentukan separuh hasil'),
            p(
              'Pilih varietas unggul bersertifikat yang cocok dengan wilayah dan musim. Untuk daerah yang sering terserang wereng batang cokelat, pilih varietas yang memang dianjurkan tahan wereng, dan tanyakan anjuran terbaru ke penyuluh setempat karena daftarnya berubah mengikuti biotipe wereng di lapangan.',
            ),
            p(
              'Kebutuhan benih sekitar 25 kg per hektare bila menggunakan bibit muda dan tanam sistem legowo. Menyebar benih lebih banyak tidak membuat hasil naik, hanya membuat persemaian rapat dan bibit kurus.',
            ),
            p(
              'Uji benih dengan larutan air garam: benih yang tenggelam dipakai, yang mengapung dibuang. Setelah itu rendam benih 24 jam, tiriskan, lalu peram 24 sampai 48 jam sampai berkecambah.',
            ),
            tip(
              'Sebelum semai, periksa airnya',
              'Persemaian butuh air yang bisa diatur. Petak semai yang tergenang terus membuat akar bibit lemah dan sulit dicabut.',
            ),
          ],
          CYBEX,
        ),
        card(
          'Olah tanah dan petak persemaian',
          [
            h('Dari bajak sampai perataan'),
            p(
              'Olah tanah dua kali: bajak untuk membalik tanah dan membenamkan sisa jerami, lalu garu untuk melumpurkan dan meratakan. Beri jeda beberapa hari di antaranya supaya sisa tanaman sempat melapuk.',
            ),
            p(
              'Permukaan sawah yang rata itu penting. Petak yang bergelombang membuat sebagian bibit tenggelam dan sebagian lain kekeringan pada tinggi air yang sama.',
            ),
            p(
              'Petak persemaian dibuat sekitar 4 persen dari luas sawah, dengan lebar bedengan sekitar 1 sampai 1,2 meter agar mudah dijangkau dari kedua sisi. Buat saluran kecil di antara bedengan.',
            ),
            p(
              'Bibit siap dipindah pada umur 15 sampai 21 hari. Bibit muda membentuk anakan lebih banyak daripada bibit tua.',
            ),
            keliru(
              'Sering keliru',
              'Menanam bibit berumur di atas 25 hari karena menunggu air. Bibit tua kehilangan sebagian kemampuan membentuk anakan, dan itu tidak bisa dikejar dengan menambah pupuk.',
            ),
          ],
          CYBEX,
        ),
        video(
          'Menyiapkan lahan dan menanam padi dengan hemat',
          'cmnKfY2EpJE',
          'Mitra Bertani TV',
          12,
        ),
        drill('Latihan · Lahan dan persemaian', [
          ask(
            'Bibit padi sebaiknya dipindah pada umur',
            ['15 sampai 21 hari', '35 sampai 40 hari', '50 hari'],
            0,
            'Bibit muda membentuk anakan lebih banyak daripada bibit tua.',
          ),
          ask(
            'Uji benih dengan larutan air garam bertujuan',
            [
              'Memisahkan benih bernas dari benih hampa',
              'Membunuh hama benih',
              'Mempercepat panen',
            ],
            0,
            'Benih hampa mengapung karena rongganya besar.',
          ),
          ask(
            'Sawah yang permukaannya tidak rata menyebabkan',
            [
              'Sebagian bibit tenggelam, sebagian kekeringan',
              'Pupuk lebih hemat',
              'Gulma tidak tumbuh',
            ],
            0,
            'Pengaturan tinggi air menjadi mustahil di petak yang bergelombang.',
          ),
        ]),
      ],
    },
    // ---------------------------------------------------------------- Unit 2
    {
      title: 'Unit 2 · Tanam Jajar Legowo',
      lessons: [
        card(
          'Apa itu jajar legowo dan kenapa dipakai',
          [
            h('Barisan rapat, lorong kosong'),
            p(
              'Jajar legowo adalah pola tanam berselang: beberapa barisan padi ditanam rapat, lalu satu barisan sengaja dikosongkan sebagai lorong. Pola yang umum adalah legowo 2:1 dan 4:1.',
            ),
            p(
              'Manfaatnya, semakin banyak rumpun yang mendapat cahaya seperti tanaman pinggir. Barisan pinggir selalu tumbuh paling baik karena cahaya dan udaranya paling banyak, dan legowo memperbanyak jumlah barisan pinggir itu.',
            ),
            p(
              'Lorong kosong juga memudahkan pekerjaan: memupuk, menyiang, mengamati hama, sampai menyemprot bisa dilakukan tanpa menginjak rumpun.',
            ),
            p(
              'Pada legowo 2:1, jarak yang umum dipakai sekitar 25 x 12,5 cm dengan lorong 50 cm. Populasi tanaman per hektare justru naik dibanding tanam tegel biasa.',
            ),
            tip(
              'Pilih pola sesuai tenaga',
              'Legowo 2:1 memberi hasil paling tinggi tapi butuh tenaga tanam lebih banyak. Legowo 4:1 lebih ringan dikerjakan pada lahan luas.',
            ),
          ],
          DEMAK,
        ),
        card(
          'Menanam dan menyulam',
          [
            h('Dangkal, tegak, sedikit bibit'),
            p(
              'Tanam 1 sampai 3 bibit per lubang dengan kedalaman sekitar 2 sampai 3 cm. Menanam terlalu dalam memperlambat munculnya anakan.',
            ),
            p(
              'Tanam tegak, jangan miring atau rebah. Bibit yang rebah butuh waktu lebih lama untuk berdiri dan tertinggal dari yang lain.',
            ),
            p(
              'Kondisi air saat tanam sebaiknya macak-macak, yaitu basah tapi tidak tergenang. Genangan dalam membuat bibit muda mengapung dan hanyut.',
            ),
            p(
              'Sulam rumpun yang mati dalam 7 sampai 10 hari pertama menggunakan bibit dari persemaian yang sama.',
            ),
            keliru(
              'Sering keliru',
              'Menanam banyak bibit per lubang supaya terlihat penuh. Anakan justru berebut hara dan cahaya, dan jumlah malai per rumpun tidak ikut bertambah.',
            ),
          ],
          CYBEX,
        ),
        video('Praktik tanam padi sistem jajar legowo', 'K205025ZuSk', 'Dafa Agro Indonesia', 9),
        drill('Latihan · Tanam jajar legowo', [
          ask(
            'Prinsip dasar jajar legowo adalah',
            [
              'Barisan tanaman rapat diselingi lorong kosong',
              'Menanam sejarang mungkin',
              'Menanam dua kali dalam satu petak',
            ],
            0,
            'Lorong kosong memperbanyak barisan yang berperilaku seperti tanaman pinggir.',
          ),
          ask(
            'Jumlah bibit per lubang tanam yang dianjurkan',
            ['1 sampai 3 bibit', '8 sampai 10 bibit', 'Sebanyak mungkin'],
            0,
            'Bibit berlebih hanya membuat anakan berebut hara dan cahaya.',
          ),
          ask(
            'Kondisi air sawah saat tanam sebaiknya',
            ['Macak-macak, basah tapi tidak tergenang', 'Tergenang 20 cm', 'Kering retak'],
            0,
            'Genangan dalam membuat bibit muda mengapung dan hanyut.',
          ),
        ]),
      ],
      quiz: [
        ask(
          'Kebutuhan benih padi untuk satu hektare dengan bibit muda sekitar',
          ['5 kg', '25 kg', '100 kg'],
          1,
        ),
        ask(
          'Keunggulan utama jajar legowo adalah',
          [
            'Lebih banyak rumpun mendapat cahaya seperti tanaman pinggir',
            'Menghemat benih hingga setengah',
            'Tidak perlu dipupuk',
          ],
          0,
        ),
        ask(
          'Bibit padi yang terlalu tua saat ditanam menyebabkan',
          ['Jumlah anakan berkurang', 'Batang lebih kuat', 'Panen lebih cepat sebulan'],
          0,
        ),
        ask(
          'Kedalaman menanam bibit padi yang dianjurkan',
          ['2 sampai 3 cm', '10 cm', 'Diletakkan di permukaan'],
          0,
        ),
        ask(
          'Petak persemaian dibuat seluas kira-kira',
          ['4 persen dari luas sawah', 'Setengah luas sawah', 'Sama dengan luas sawah'],
          0,
        ),
      ],
    },
    // ---------------------------------------------------------------- Unit 3
    {
      title: 'Unit 3 · Pengairan Berselang',
      lessons: [
        card(
          'Sawah tidak harus tergenang terus',
          [
            h('Pengairan berselang, langkah demi langkah'),
            p(
              'Saat bibit baru ditanam, kondisi sawah dibuat macak-macak. Setelah itu air dialirkan sampai setinggi 2 sampai 5 cm dan dipertahankan sampai tanaman berumur sekitar 10 hari.',
            ),
            p(
              'Selanjutnya biarkan sawah mengering sendiri, biasanya 5 sampai 6 hari, sampai permukaan tanah retak rambut. Setelah retak sekitar satu hari, airi lagi sampai 5 cm. Ulangi siklus ini selama fase pertumbuhan.',
            ),
            p(
              'Pada fase bunting sampai pembungaan, genangan dipertahankan sekitar 5 cm dan jangan sampai kekeringan. Fase ini paling peka terhadap kekurangan air.',
            ),
            p(
              'Menjelang panen, sekitar 10 sampai 15 hari sebelumnya, sawah dikeringkan supaya gabah masak merata dan lahan mudah dilalui saat panen.',
            ),
            tip(
              'Hemat air, hemat biaya',
              'Pengairan berselang memangkas kebutuhan air tanpa menurunkan hasil, dan pada banyak kasus justru menaikkannya.',
            ),
          ],
          BSIP,
        ),
        card(
          'Kenapa tergenang terus justru merugikan',
          [
            h('Akar juga perlu bernapas'),
            p(
              'Tanah yang terus tergenang miskin oksigen. Akar padi tumbuh dangkal, lebih cepat menua, dan penyerapan hara terganggu.',
            ),
            p(
              'Genangan terus-menerus juga menciptakan lingkungan lembap yang disukai keong mas, mempermudah tikus bersarang di pematang, dan mempercepat perkembangan beberapa penyakit.',
            ),
            p(
              'Saat sawah dikeringkan sesaat, akar terpicu tumbuh lebih dalam, anakan tumbuh lebih kokoh, dan gas berbahaya dalam tanah ikut terbuang.',
            ),
            keliru(
              'Sering keliru',
              'Mengeringkan sawah pada fase bunting dan berbunga karena mengikuti jadwal berselang secara kaku. Justru pada fase itu genangan harus dijaga.',
            ),
          ],
          BSIP,
        ),
        video('Cara pengairan sawah dari awal sampai panen', 'U093IoAG-jY', 'Teman Bertumbuh', 11),
        drill('Latihan · Pengairan', [
          ask(
            'Pada pengairan berselang, sawah dikeringkan sampai',
            [
              'Permukaan tanah retak rambut sekitar satu hari',
              'Tanah berdebu selama dua minggu',
              'Tanaman layu semua',
            ],
            0,
            'Setelah retak sehari, sawah diairi lagi sampai sekitar 5 cm.',
          ),
          ask(
            'Fase yang paling tidak boleh kekurangan air adalah',
            [
              'Fase bunting sampai pembungaan',
              'Fase 10 hari setelah tanam',
              'Dua minggu sebelum panen',
            ],
            0,
            'Kekeringan pada fase ini langsung menurunkan jumlah gabah isi.',
          ),
          ask(
            'Sawah dikeringkan menjelang panen sekitar',
            ['10 sampai 15 hari sebelum panen', 'Sehari sebelum panen', 'Tidak pernah dikeringkan'],
            0,
            'Pengeringan membuat gabah masak merata dan lahan mudah dilalui saat panen.',
          ),
        ]),
      ],
    },
    // ---------------------------------------------------------------- Unit 4
    {
      title: 'Unit 4 · Pemupukan',
      lessons: [
        card(
          'Membagi pupuk mengikuti umur tanaman',
          [
            h('Sekali tabur bukan cara yang hemat'),
            p(
              'Pupuk fosfor dan sebagian kalium biasanya diberikan sekaligus sebagai pupuk dasar saat tanam, karena hara ini tidak mudah hilang tercuci.',
            ),
            p(
              'Nitrogen dibagi menjadi beberapa kali: sebagian saat tanaman berumur sekitar 7 sampai 14 hari, sebagian pada fase anakan aktif sekitar 21 sampai 28 hari, dan sisanya menjelang fase primordia atau bunting.',
            ),
            p(
              'Membagi pemberian nitrogen membuat lebih banyak pupuk terserap tanaman dan lebih sedikit hilang menguap atau terbawa air. Ini juga menekan risiko tanaman terlalu rimbun sehingga mudah roboh dan disukai wereng.',
            ),
            tip(
              'Pupuk saat air dangkal',
              'Taburkan pupuk ketika air sawah dangkal atau macak-macak, lalu biarkan meresap sebelum menambah air. Menabur pada genangan dalam membuat pupuk hanyut.',
            ),
          ],
          CYBEX,
        ),
        card(
          'Membaca warna daun sebelum menambah pupuk',
          [
            h('Tanaman memberi tahu kebutuhannya'),
            p(
              'Kebutuhan nitrogen bisa diperkirakan dari warna daun. Daun yang hijau pucat menandakan kurang nitrogen, sedangkan daun hijau sangat gelap pada pertanaman yang rimbun menandakan kelebihan.',
            ),
            p(
              'Bagan warna daun atau BWD adalah alat sederhana untuk membandingkan warna daun dengan skala warna. Pengamatan dilakukan pada daun teratas yang sudah membuka penuh, di beberapa titik yang mewakili petak.',
            ),
            p(
              'Kelebihan nitrogen bukan sekadar boros. Tanaman menjadi lemas dan tinggi sehingga mudah rebah, dan populasi wereng batang cokelat berkembang lebih cepat pada pertanaman yang terlalu subur dan rimbun.',
            ),
            keliru(
              'Sering keliru',
              'Menambah urea setiap kali daun terlihat kurang hijau tanpa melihat fase tanaman. Setelah fase pembungaan, tambahan nitrogen tidak lagi menambah jumlah gabah isi.',
            ),
          ],
          PUSTAKA,
        ),
        video('Mengatur pemupukan padi supaya efisien', 'hcx7-pGG93I', 'Mitra Bertani TV', 10),
        drill('Latihan · Pemupukan', [
          ask(
            'Pupuk nitrogen sebaiknya diberikan',
            ['Dibagi beberapa kali sesuai umur tanaman', 'Sekaligus di awal', 'Setelah panen'],
            0,
            'Pembagian membuat lebih banyak nitrogen terserap dan lebih sedikit hilang.',
          ),
          ask(
            'Bagan warna daun (BWD) dipakai untuk memperkirakan kebutuhan',
            ['Nitrogen', 'Kapur', 'Air'],
            0,
            'Warna daun berkaitan erat dengan kecukupan nitrogen pada tanaman padi.',
          ),
          ask(
            'Kelebihan nitrogen pada padi berisiko menyebabkan',
            ['Tanaman mudah rebah dan disukai wereng', 'Gabah lebih berat', 'Panen lebih cepat'],
            0,
            'Pertanaman yang terlalu rimbun menjadi lingkungan ideal bagi wereng.',
          ),
        ]),
      ],
      quiz: [
        ask(
          'Pupuk fosfor umumnya diberikan',
          ['Sekaligus sebagai pupuk dasar', 'Dibagi lima kali', 'Setelah panen'],
          0,
        ),
        ask(
          'Menabur pupuk saat genangan air dalam berisiko',
          ['Pupuk hanyut dan terbuang', 'Pupuk lebih cepat terserap', 'Tanaman terbakar'],
          0,
        ),
        ask(
          'Pengairan berselang menghemat air dengan cara',
          [
            'Menggenangi dan mengeringkan secara bergantian',
            'Menggenangi terus sepanjang musim',
            'Tidak mengairi sama sekali',
          ],
          0,
        ),
        ask(
          'Genangan air perlu dijaga terutama pada fase',
          ['Bunting sampai pembungaan', 'Satu minggu setelah tanam', 'Menjelang panen'],
          0,
        ),
        ask(
          'Daun padi yang hijau sangat gelap pada pertanaman rimbun menandakan',
          ['Nitrogen berlebih', 'Kekurangan air', 'Serangan tikus'],
          0,
        ),
      ],
    },
    // ---------------------------------------------------------------- Unit 5
    {
      title: 'Unit 5 · Hama, Panen, dan Pasca Panen',
      lessons: [
        card(
          'Tikus dan wereng: dua masalah terbesar',
          [
            h('Tikus dilawan bersama-sama, bukan sendiri'),
            p(
              'Tikus bergerak lintas petak, jadi pengendalian oleh satu petani saja tidak pernah cukup. Yang efektif adalah gerakan bersama: gropyokan massal, pengasapan lubang, dan penanaman serentak dalam satu hamparan.',
            ),
            p(
              'Mulai kendalikan tikus sejak sebelum tanam, terutama saat persemaian, dengan membongkar dan menggenangi lubang di pematang serta memasang pagar plastik dan perangkap di sekeliling persemaian.',
            ),
            h('Wereng batang cokelat'),
            p(
              'Wereng berkumpul di pangkal batang dekat permukaan air. Amati dengan membuka rumpun dan melihat pangkalnya, bukan dari atas. Serangan berat membuat tanaman mengering seperti terbakar, yang disebut hopperburn.',
            ),
            p(
              'Kuncinya varietas tahan, tanam serentak, pemupukan nitrogen yang tidak berlebihan, dan menjaga musuh alami seperti laba-laba dan kepik. Penyemprotan insektisida yang tidak tepat justru membunuh musuh alami dan memicu ledakan populasi wereng berikutnya.',
            ),
            keliru(
              'Sering keliru',
              'Menyemprot insektisida secara terjadwal walaupun wereng belum ada. Selain boros, cara ini mempercepat kekebalan wereng dan menghabiskan musuh alaminya.',
            ),
          ],
          PUSTAKA,
        ),
        card(
          'Panen pada waktu yang tepat',
          [
            h('Menunggu terlalu lama sama ruginya dengan terlalu cepat'),
            p(
              'Padi siap panen ketika sekitar 90 sampai 95 persen gabah pada malai sudah menguning, butirannya terasa keras saat ditekan, dan tangkai malai merunduk.',
            ),
            p(
              'Panen terlalu awal menghasilkan banyak gabah hijau dan beras yang mudah patah saat digiling. Panen terlambat membuat gabah rontok di sawah dan lebih banyak dimakan burung serta tikus.',
            ),
            p(
              'Setelah dirontokkan, gabah harus segera dikeringkan. Gabah basah yang menumpuk lebih dari sehari akan panas dan bisa berkecambah sendiri di dalam karung.',
            ),
            p(
              'Jemur di lantai jemur beralas, bukan langsung di jalan beraspal, dan balik gabah beberapa kali supaya keringnya merata.',
            ),
            tip(
              'Jangan jemur sampai terlalu kering',
              'Gabah yang dijemur berlebihan menjadi rapuh dan banyak beras patah saat digiling.',
            ),
          ],
          'Pustaka Kementan, Penanganan Panen dan Pasca Panen Padi',
        ),
        video('Mengamati dan mengendalikan wereng cokelat', 'FV9piKU2AVQ', 'Tanilink TV', 10),
        drill('Latihan · Hama dan panen', [
          ask(
            'Pengendalian tikus paling efektif dilakukan dengan',
            [
              'Gerakan bersama satu hamparan sejak sebelum tanam',
              'Satu petani menjaga petaknya sendiri',
              'Menunggu sampai panen',
            ],
            0,
            'Tikus bergerak lintas petak, sehingga pengendalian sendirian selalu bocor.',
          ),
          ask(
            'Wereng batang cokelat paling banyak ditemukan di',
            ['Pangkal batang dekat permukaan air', 'Ujung daun bendera', 'Dalam gabah'],
            0,
            'Karena itu pengamatan dilakukan dengan membuka rumpun, bukan melihat dari atas.',
          ),
          ask(
            'Padi siap dipanen ketika',
            [
              '90 sampai 95 persen gabah pada malai menguning',
              'Baru setengah malai menguning',
              'Semua daun sudah kering total',
            ],
            0,
            'Terlalu awal menghasilkan gabah hijau, terlalu lambat membuat gabah rontok.',
          ),
          ask(
            'Gabah basah yang menumpuk lebih dari sehari berisiko',
            [
              'Panas dan berkecambah dalam karung',
              'Menjadi lebih berat dan mahal',
              'Lebih tahan disimpan',
            ],
            0,
            'Respirasi gabah basah menghasilkan panas yang merusak mutu beras.',
          ),
        ]),
      ],
    },
  ],
  finalTest: [
    ask(
      'Umur bibit padi yang dianjurkan saat pindah tanam',
      ['15 sampai 21 hari', '30 sampai 40 hari', '50 hari'],
      0,
    ),
    ask(
      'Pola jajar legowo 2:1 berarti',
      [
        'Dua barisan rapat diselingi satu lorong kosong',
        'Dua tanaman per lubang',
        'Dua kali tanam dalam semusim',
      ],
      0,
    ),
    ask('Jumlah bibit per lubang yang dianjurkan', ['1 sampai 3 bibit', '10 bibit', '20 bibit'], 0),
    ask(
      'Pada pengairan berselang, sawah diairi kembali setelah',
      ['Permukaan tanah retak sekitar satu hari', 'Tanah kering sebulan', 'Tanaman layu'],
      0,
    ),
    ask(
      'Fase padi yang paling peka terhadap kekurangan air',
      ['Bunting sampai pembungaan', 'Tujuh hari setelah tanam', 'Menjelang panen'],
      0,
    ),
    ask(
      'Nitrogen diberikan bertahap karena',
      [
        'Mengurangi kehilangan pupuk dan menyesuaikan kebutuhan tanaman',
        'Harganya lebih murah',
        'Mempercepat panen',
      ],
      0,
    ),
    ask(
      'Alat sederhana untuk memperkirakan kebutuhan nitrogen adalah',
      ['Bagan warna daun', 'Meteran air', 'Timbangan gabah'],
      0,
    ),
    ask(
      'Penyemprotan insektisida terjadwal tanpa pengamatan berisiko',
      [
        'Membunuh musuh alami dan memicu ledakan wereng',
        'Menambah anakan',
        'Membuat gabah lebih berisi',
      ],
      0,
    ),
    ask(
      'Padi dipanen saat gabah pada malai menguning sekitar',
      ['90 sampai 95 persen', '50 persen', '100 persen dan daun kering total'],
      0,
    ),
    ask(
      'Setelah dirontokkan, gabah sebaiknya',
      [
        'Segera dikeringkan',
        'Disimpan basah dalam karung seminggu',
        'Langsung digiling dalam keadaan basah',
      ],
      0,
    ),
  ],
};
