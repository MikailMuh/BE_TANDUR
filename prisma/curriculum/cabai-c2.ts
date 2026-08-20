import { ask, card, drill, h, keliru, p, tip, video, LevelSeed } from './dsl';

const BALITSA = 'Balitsa, Petunjuk Teknis Budidaya Cabai Rawit';
const CYBEX = 'Cybex Kementan, Materi Penyuluhan Budidaya Cabai';
const DITJEN_HORTI = 'Ditjen Hortikultura Kementan, Teknik Pengendalian Penyakit Kuning pada Cabai';
const PUSTAKA = 'Pustaka Kementan, Kendalikan Hama Penyakit Tepat pada Cabai';

export const cabaiC2: LevelSeed = {
  commodity: 'CABAI',
  code: 'C2',
  title: 'Rawat, Lindungi, Panen',
  description:
    'Merawat cabai dari umur dua minggu sampai panen berulang: pupuk, perempelan, hama, penyakit, dan pasca panen.',
  estimatedMinutes: 135,
  order: 2,
  mapX: 250,
  mapY: 430,
  shapeVariant: 1,
  units: [
    // ---------------------------------------------------------------- Unit 1
    {
      title: 'Unit 1 · Pupuk Susulan & Air',
      lessons: [
        card(
          'Jadwal pupuk berdasarkan umur tanaman',
          [
            h('Tiga tahap yang perlu diingat'),
            p(
              'Umur 7 sampai 21 hari setelah tanam, kebutuhan condong ke nitrogen untuk membentuk daun dan cabang. Kocoran NPK sekitar 5 gram per tanaman, atau 2 kg NPK per 200 liter air dengan takaran 200 ml per tanaman, seminggu sekali.',
            ),
            p(
              'Umur 25 sampai 40 hari, tanaman bersiap berbunga. Naikkan menjadi sekitar 4 kg NPK per 200 liter air, dan mulai geser ke pupuk yang kandungan fosfor dan kaliumnya lebih tinggi.',
            ),
            p(
              'Setelah mulai berbuah, naikkan lagi ke kisaran 5 sampai 6 kg per 200 liter air dan pertahankan sampai panen terakhir. Kalium yang cukup membuat buah padat, tidak mudah rontok, dan tahan simpan.',
            ),
            tip(
              'Kocor, jangan tabur di dekat batang',
              'Pupuk butiran yang menempel di pangkal batang bisa membakar. Kalau menabur, buat larikan kecil sekitar 10 cm dari batang lalu tutup tanah.',
            ),
            keliru(
              'Sering keliru',
              'Menambah dosis saat tanaman terlihat lambat. Kalau daun tua menguning merata, itu memang kurang nitrogen. Tapi kalau daun muda yang menguning atau keriting, masalahnya hama atau virus, dan pupuk tambahan tidak menolong.',
            ),
          ],
          CYBEX,
        ),
        card(
          'Air: cukup, tapi tidak menggenang',
          [
            h('Kapan cabai paling butuh air'),
            p(
              'Kebutuhan air memuncak saat berbunga dan mengisi buah. Kekeringan pada masa ini adalah penyebab paling umum bunga rontok sebelum menjadi buah.',
            ),
            p(
              'Di polybag, siram pagi dan sore pada musim kemarau, sekali sehari saat mendung. Ukurannya: media lembap sampai kedalaman satu ruas jari, bukan becek.',
            ),
            p(
              'Di lahan, penyiraman lewat parit lebih hemat tenaga. Jangan biarkan air menggenang di parit lebih dari beberapa jam, karena akar cabai membusuk pada tanah yang jenuh air.',
            ),
            keliru(
              'Sering keliru',
              'Menyiram sedikit tapi sering. Air yang cuma membasahi permukaan membuat akar tumbuh dangkal. Lebih baik menyiram sampai media basah merata, lalu tunggu sampai lapisan atas mulai kering.',
            ),
          ],
          BALITSA,
        ),
        video('Pupuk NPK untuk cabai: kocor atau tabur', 'R3rwZQBuwdk', 'BOS TERONG CHANNEL', 10),
        drill('Latihan · Pupuk dan air', [
          ask(
            'Waktu terbaik mengocor pupuk adalah',
            [
              'Sebelum jam 9 pagi atau setelah jam 4 sore',
              'Tengah hari saat panas',
              'Saat hujan deras',
            ],
            0,
            'Menghindari penguapan yang membuat larutan pupuk di sekitar akar menjadi terlalu pekat.',
          ),
          ask(
            'Daun tua menguning merata dari bawah paling mungkin menandakan',
            ['Kekurangan nitrogen', 'Serangan virus kuning', 'Kelebihan air'],
            0,
            'Nitrogen bersifat mobil: tanaman menariknya dari daun tua ke daun muda saat kekurangan.',
          ),
          ask(
            'Kekurangan air saat fase berbunga paling sering menyebabkan',
            ['Bunga rontok sebelum jadi buah', 'Daun berlubang', 'Batang membesar'],
            0,
            'Tanaman menggugurkan bunga lebih dulu ketika air tidak cukup untuk menopang semuanya.',
          ),
        ]),
      ],
    },
    // ---------------------------------------------------------------- Unit 2
    {
      title: 'Unit 2 · Perempelan & Penopang',
      lessons: [
        card(
          'Membuang tunas air di bawah cabang Y',
          [
            h('Kenapa tunas bawah dibuang'),
            p(
              'Cabai membentuk percabangan menyerupai huruf Y pada umur sekitar 20 sampai 30 hari setelah tanam. Semua tunas yang tumbuh di ketiak daun di bawah cabang Y itu disebut tunas air dan sebaiknya dibuang.',
            ),
            p(
              'Tunas air menghabiskan energi untuk daun yang tidak akan berbuah banyak, sekaligus membuat bagian bawah tanaman rimbun dan lembap. Kelembapan di pangkal itulah yang mengundang jamur dan membuat percikan tanah menempel ke daun.',
            ),
            p(
              'Rempel dengan tangan bersih saat tunas masih kecil, pagi hari saat cuaca cerah supaya luka cepat kering. Kalau memakai gunting, seka dulu dengan alkohol antar tanaman.',
            ),
            keliru(
              'Sering keliru',
              'Merempel saat mendung atau setelah hujan. Luka yang lama basah adalah pintu masuk jamur dan bakteri.',
            ),
          ],
          BALITSA,
        ),
        card(
          'Ajir, tali, dan menjaga tanaman tetap tegak',
          [
            h('Tanaman roboh berarti panen hilang'),
            p(
              'Cabai yang sedang penuh buah menjadi berat dan mudah rebah saat angin atau hujan. Ajir bambu setinggi 100 sampai 125 cm yang ditancapkan sejak awal harus diikat ulang setiap 2 sampai 3 minggu mengikuti tinggi tanaman.',
            ),
            p(
              'Ikat pada batang utama, bukan pada cabang buah. Bentuk ikatan angka delapan: satu putaran melingkari ajir, satu putaran melingkari batang, jadi batang punya ruang untuk membesar.',
            ),
            p(
              'Di lahan luas, bisa juga memakai tali lanjaran memanjang di kanan kiri barisan tanaman yang ditopang tiang setiap 3 sampai 4 meter.',
            ),
            tip(
              'Periksa setelah hujan angin',
              'Tanaman yang miring segera ditegakkan sebelum akarnya telanjur putus di satu sisi.',
            ),
          ],
          CYBEX,
        ),
        video('Merawat cabai supaya panennya melimpah', '_FbhhAw0HDQ', 'Dari Benih ke Piring', 12),
        drill('Latihan · Perempelan dan penopang', [
          ask(
            'Tunas air pada cabai adalah tunas yang tumbuh di',
            ['Ketiak daun di bawah cabang Y', 'Ujung batang utama', 'Pangkal buah'],
            0,
            'Semua tunas di bawah percabangan Y dibuang supaya energi terpusat ke cabang produktif.',
          ),
          ask(
            'Waktu terbaik melakukan perempelan',
            ['Pagi hari saat cuaca cerah', 'Malam hari', 'Sesaat setelah hujan'],
            0,
            'Luka rempelan perlu cepat kering supaya tidak dimasuki jamur dan bakteri.',
          ),
          ask(
            'Ikatan angka delapan pada ajir berfungsi untuk',
            [
              'Menghemat tali',
              'Memberi ruang batang membesar tanpa tercekik',
              'Mempercepat pembungaan',
            ],
            1,
            'Ikatan langsung yang rapat akan mencekik batang saat diameternya bertambah.',
          ),
        ]),
      ],
      quiz: [
        ask(
          'Pupuk susulan pada fase berbuah sebaiknya lebih tinggi kandungan',
          ['Nitrogen', 'Kalium dan fosfor', 'Kapur'],
          1,
        ),
        ask(
          'Percabangan berbentuk Y pada cabai muncul sekitar umur',
          ['5 hari setelah tanam', '20 sampai 30 hari setelah tanam', '90 hari setelah tanam'],
          1,
        ),
        ask(
          'Menyiram sedikit tapi sering menyebabkan',
          ['Akar tumbuh dangkal', 'Buah lebih pedas', 'Daun lebih tebal'],
          0,
        ),
        ask(
          'Ikatan ke ajir dibuat pada bagian',
          ['Batang utama', 'Cabang yang sedang berbuah', 'Daun teratas'],
          0,
        ),
        ask(
          'Kelembapan berlebih di pangkal tanaman berisiko karena',
          [
            'Mengundang jamur dan penyakit pangkal batang',
            'Membuat buah cepat merah',
            'Menambah jumlah bunga',
          ],
          0,
        ),
      ],
    },
    // ---------------------------------------------------------------- Unit 3
    {
      title: 'Unit 3 · Hama Pengisap',
      lessons: [
        card(
          'Trips, kutu daun, dan tungau: bedanya di arah keriting',
          [
            h('Baca gejalanya dulu, jangan langsung menyemprot'),
            p(
              'Trips mengisap dari permukaan bawah daun. Daun muda menjadi keriting ke atas, permukaan bawahnya tampak keperakan lalu berubah cokelat. Serangan memuncak di musim kemarau.',
            ),
            p(
              'Kutu daun atau afid berkumpul di pucuk dan bawah daun muda. Daun keriting dan mengkerut, permukaannya lengket oleh embun madu, sering diikuti semut dan jelaga hitam.',
            ),
            p(
              'Tungau sangat kecil dan sulit dilihat mata telanjang. Daun muda keriting ke bawah, menebal, kaku, dan warnanya menjadi cokelat mengilap seperti tembaga.',
            ),
            tip(
              'Balik daunnya',
              'Hampir semua hama pengisap ada di permukaan bawah daun. Memeriksa dari atas saja hampir selalu terlambat.',
            ),
            keliru(
              'Sering keliru',
              'Menyebut semua daun keriting sebagai virus. Keriting akibat trips dan tungau masih bisa pulih setelah hamanya dikendalikan. Keriting karena virus tidak bisa.',
            ),
          ],
          PUSTAKA,
        ),
        card(
          'Mengendalikan tanpa boros semprot',
          [
            h('Urutan tindakan dari yang paling murah'),
            p(
              'Pasang perangkap kuning berperekat sekitar 40 lembar per 1000 meter persegi, setinggi tajuk tanaman. Selain menangkap, perangkap ini adalah alat pemantau: kalau tangkapan melonjak, populasi sedang naik.',
            ),
            p(
              'Jaga kebersihan kebun dan cabut gulma di sekitar bedengan, karena banyak hama pengisap bertahan hidup di gulma sebelum pindah ke cabai.',
            ),
            p(
              'Kalau serangan sudah melewati ambang, semprot pada sore hari dan arahkan nozel ke permukaan bawah daun. Bahan aktif dirotasi setiap 2 sampai 3 kali aplikasi supaya hama tidak kebal.',
            ),
            keliru(
              'Sering keliru',
              'Menaikkan dosis saat semprotan terasa kurang mempan. Yang salah biasanya sasaran dan waktu, bukan dosis. Dosis berlebih mempercepat kekebalan hama dan membunuh musuh alami.',
            ),
          ],
          PUSTAKA,
        ),
        video('Mengatasi trips, tungau, dan kutu daun pada cabai', 'wOGVmF4RUHY', 'JR farmer', 9),
        drill('Latihan · Hama pengisap', [
          ask(
            'Daun muda keriting ke atas dengan permukaan bawah keperakan menandakan serangan',
            ['Trips', 'Ulat grayak', 'Lalat buah'],
            0,
            'Bekas isapan trips membuat jaringan bawah daun berwarna keperakan sebelum mencokelat.',
          ),
          ask(
            'Perangkap kuning berperekat dipasang setinggi',
            ['Menempel di tanah', 'Setinggi tajuk tanaman', 'Dua meter di atas tanaman'],
            1,
            'Hama terbang di sekitar tajuk, jadi perangkap harus berada di ketinggian itu.',
          ),
          ask(
            'Rotasi bahan aktif pestisida bertujuan',
            ['Menghemat biaya', 'Mencegah hama menjadi kebal', 'Mempercepat pembungaan'],
            1,
            'Pemakaian bahan aktif yang sama terus-menerus menyeleksi individu hama yang tahan.',
          ),
        ]),
      ],
    },
    // ---------------------------------------------------------------- Unit 4
    {
      title: 'Unit 4 · Kutu Kebul & Virus Kuning',
      lessons: [
        card(
          'Virus kuning keriting dan siapa yang membawanya',
          [
            h('Penyakit yang tidak bisa diobati'),
            p(
              'Penyakit kuning pada cabai disebabkan virus kelompok Begomovirus, yang biasa disebut virus gemini. Gejalanya: daun muda menguning berpola atau menguning seluruhnya, mengeriting, mengecil dan kaku, tanaman kerdil, dan buah nyaris tidak terbentuk.',
            ),
            p(
              'Virus ini tidak menular lewat sentuhan atau angin. Penularnya kutu kebul, serangga putih kecil yang beterbangan begitu daun disentuh. Sekali tanaman terinfeksi, tidak ada obat yang bisa menyembuhkannya.',
            ),
            p(
              'Karena itu pengendaliannya adalah menekan kutu kebul dan membuang sumber penularan, bukan mengobati tanaman yang sudah sakit.',
            ),
            keliru(
              'Sering keliru',
              'Menyemprot fungisida ke tanaman bergejala virus kuning. Penyebabnya virus, bukan jamur. Yang perlu ditekan adalah kutu kebulnya.',
            ),
          ],
          DITJEN_HORTI,
        ),
        card(
          'Tindakan saat menemukan tanaman bergejala',
          [
            h('Cabut, kantongi, musnahkan'),
            p(
              'Cabut tanaman yang sudah jelas bergejala, masukkan ke karung atau kantong di tempat, lalu bakar atau kubur jauh dari kebun. Membiarkannya berdiri berarti menyediakan sumber virus untuk seluruh kebun.',
            ),
            p(
              'Pencegahannya berlapis: pakai benih sehat, pasang mulsa perak yang memantulkan cahaya, tanam pembatas seperti jagung di tepi kebun, jaga jarak tanam supaya tidak terlalu rimbun, dan kendalikan kutu kebul sejak persemaian.',
            ),
            p(
              'Bersihkan gulma berdaun lebar di sekitar kebun. Banyak di antaranya menjadi inang virus dan kutu kebul saat tidak ada pertanaman cabai.',
            ),
            tip(
              'Periksa persemaian juga',
              'Bibit yang sudah tertular di persemaian akan membawa virus ke lahan. Tutup persemaian dengan kain kasa halus.',
            ),
          ],
          DITJEN_HORTI,
        ),
        video('Mengenal dan mengendalikan kutu kebul', 'kboIwVt8dGc', 'Tanilogys', 11),
        drill('Latihan · Virus kuning', [
          ask(
            'Virus kuning keriting pada cabai ditularkan oleh',
            ['Kutu kebul', 'Cacing tanah', 'Air hujan'],
            0,
            'Kutu kebul Bemisia tabaci adalah vektor utama Begomovirus pada cabai.',
          ),
          ask(
            'Tanaman cabai yang sudah jelas terserang virus kuning sebaiknya',
            [
              'Disemprot fungisida dosis tinggi',
              'Dicabut lalu dimusnahkan jauh dari kebun',
              'Dipupuk lebih banyak agar pulih',
            ],
            1,
            'Tidak ada obat untuk tanaman yang sudah terinfeksi virus. Yang tersisa hanya memutus sumber penularan.',
          ),
          ask(
            'Menanam jagung sebagai pembatas di tepi kebun cabai bertujuan',
            [
              'Menghalangi kutu kebul masuk ke pertanaman',
              'Menambah hasil panen cabai',
              'Menaikkan pH tanah',
            ],
            0,
            'Tanaman pembatas yang lebih tinggi menghambat serangga vektor terbang masuk.',
          ),
        ]),
      ],
      quiz: [
        ask(
          'Perbedaan keriting akibat trips dan akibat virus adalah',
          [
            'Keriting akibat trips bisa pulih setelah hama dikendalikan',
            'Keduanya sama saja',
            'Keriting akibat virus sembuh dengan pupuk daun',
          ],
          0,
        ),
        ask(
          'Hama pengisap paling banyak ditemukan di',
          ['Permukaan bawah daun', 'Akar', 'Dalam buah'],
          0,
        ),
        ask(
          'Penyakit kuning pada cabai disebabkan oleh',
          ['Jamur tanah', 'Virus kelompok Begomovirus', 'Kekurangan kalium'],
          1,
        ),
        ask(
          'Fungsi perangkap kuning berperekat selain menangkap hama adalah',
          ['Memantau naik turunnya populasi hama', 'Menambah cahaya', 'Mengusir burung'],
          0,
        ),
        ask(
          'Waktu penyemprotan hama pengisap yang disarankan',
          ['Sore hari, diarahkan ke bawah daun', 'Siang bolong dari atas', 'Malam hari saat hujan'],
          0,
        ),
      ],
    },
    // ---------------------------------------------------------------- Unit 5
    {
      title: 'Unit 5 · Antraknosa & Layu',
      lessons: [
        card(
          'Antraknosa alias patek: bercak cekung di buah',
          [
            h('Kenali sebelum menyebar ke seluruh buah'),
            p(
              'Antraknosa disebabkan jamur Colletotrichum. Gejalanya bercak cokelat cekung pada buah yang melebar melingkar, di tengahnya sering tampak titik-titik hitam. Buah yang terserang akhirnya mengering dan gugur.',
            ),
            p(
              'Jamur ini menyebar lewat percikan air. Karena itu serangan meledak di musim hujan dan pada kebun yang terlalu rapat serta lembap.',
            ),
            p(
              'Pengendalian utamanya pencegahan: jarak tanam cukup, bedengan tinggi, buang dan musnahkan buah sakit setiap panen, dan jangan menyiram dari atas tajuk. Bila perlu, gunakan fungisida berbahan aktif mankozeb atau berbahan tembaga sesuai anjuran label, lalu rotasikan.',
            ),
            keliru(
              'Sering keliru',
              'Membuang buah patek di sela bedengan. Buah itu tetap melepas spora ke tanaman sehat. Kumpulkan dan musnahkan jauh dari kebun.',
            ),
          ],
          PUSTAKA,
        ),
        card(
          'Layu fusarium dan layu bakteri: cara membedakannya',
          [
            h('Uji gelas air, lima menit'),
            p(
              'Layu fusarium disebabkan jamur Fusarium oxysporum. Tanaman layu bertahap mulai dari daun bawah yang menguning, dan bila batang dipotong, berkas pembuluhnya berwarna cokelat.',
            ),
            p(
              'Layu bakteri disebabkan Ralstonia solanacearum. Tanaman layu mendadak dalam sehari dua hari padahal daunnya masih hijau segar.',
            ),
            p(
              'Uji sederhana: potong pangkal batang tanaman yang layu, gantung potongannya di gelas berisi air bening. Kalau muncul benang putih susu yang meleleh turun dari potongan batang dalam beberapa menit, itu layu bakteri.',
            ),
            p(
              'Keduanya tidak bisa disembuhkan. Cabut tanaman sakit beserta tanah di sekitarnya, jangan menanam cabai, tomat, atau terong berturut-turut di titik yang sama, perbaiki drainase, dan naikkan pH dengan dolomit bila tanah masam.',
            ),
            tip(
              'Musim hujan lebih berisiko',
              'Tanah yang jenuh air mempercepat penyebaran kedua patogen ini lewat aliran air dan alat pertanian.',
            ),
          ],
          BALITSA,
        ),
        video('Menjaga cabai tetap sehat di musim hujan', 'xVQP9P_Pclw', 'Mitra Bertani TV', 13),
        drill('Latihan · Penyakit jamur dan bakteri', [
          ask(
            'Gejala khas antraknosa pada buah cabai adalah',
            [
              'Bercak cokelat cekung melingkar dengan titik hitam',
              'Buah membesar tidak wajar',
              'Buah berwarna keunguan',
            ],
            0,
            'Bercak cekung berlingkar adalah tanda khas Colletotrichum pada buah.',
          ),
          ask(
            'Tanaman layu mendadak padahal daun masih hijau segar lebih mengarah ke',
            ['Layu bakteri', 'Kekurangan nitrogen', 'Serangan trips'],
            0,
            'Layu fusarium berjalan bertahap dan didahului daun bawah yang menguning.',
          ),
          ask(
            'Buah cabai yang terserang antraknosa sebaiknya',
            [
              'Dikumpulkan dan dimusnahkan jauh dari kebun',
              'Dibiarkan jatuh di bedengan',
              'Dijual dengan harga lebih murah',
            ],
            0,
            'Buah sakit yang tertinggal di kebun terus melepaskan spora ke tanaman sehat.',
          ),
        ]),
      ],
    },
    // ---------------------------------------------------------------- Unit 6
    {
      title: 'Unit 6 · Pestisida Nabati & Semprot Aman',
      lessons: [
        card(
          'Membuat pestisida nabati bawang putih',
          [
            h('Bahan yang ada di dapur'),
            p(
              'Siapkan sekitar 85 gram bawang putih, 50 ml minyak sayur, 10 ml sabun cair, dan 950 ml air. Haluskan bawang putih, campur dengan minyak sayur, lalu diamkan 24 jam.',
            ),
            p(
              'Setelah 24 jam, tambahkan air dan sabun cair, aduk, lalu saring. Larutan induk ini disimpan di botol tertutup.',
            ),
            p(
              'Saat akan dipakai, campur 50 ml larutan induk dengan 950 ml air. Kocok, lalu semprotkan pada pagi hari ke seluruh bagian tanaman, terutama permukaan bawah daun.',
            ),
            tip(
              'Uji di beberapa tanaman dulu',
              'Semprot 3 sampai 5 tanaman, tunggu 2 hari. Kalau daunnya tidak terbakar, baru pakai ke seluruh kebun.',
            ),
            keliru(
              'Sering keliru',
              'Menganggap nabati berarti bebas risiko. Konsentrasi terlalu pekat tetap bisa membakar daun, dan sebagian bahan nabati juga membunuh musuh alami.',
            ),
          ],
          'Dinas TPH Provinsi Lampung, Pembuatan Pestisida Nabati Bawang Putih',
        ),
        card(
          'Menyemprot dengan aman dan tepat sasaran',
          [
            h('Pelindung diri itu bukan pilihan'),
            p(
              'Pakai masker, sarung tangan, baju lengan panjang, dan celana panjang. Jangan menyemprot melawan arah angin. Jangan makan, minum, atau merokok saat menyemprot.',
            ),
            p(
              'Semprot pagi sebelum jam 9 atau sore setelah jam 4, saat angin tenang dan lebah penyerbuk tidak sedang aktif. Semprotan saat terik menguap sebelum sampai ke sasaran.',
            ),
            p(
              'Perhatikan tenggang waktu sebelum panen yang tertera di label. Buah yang dipanen terlalu cepat setelah disemprot masih membawa residu.',
            ),
            p(
              'Cuci alat semprot setelah dipakai dan simpan pestisida di tempat terkunci, jauh dari makanan dan jangkauan anak.',
            ),
            tip(
              'Catat apa yang disemprot',
              'Tanggal, bahan aktif, dan dosis. Catatan ini yang membuat rotasi bahan aktif benar-benar berjalan, bukan sekadar niat.',
            ),
          ],
          PUSTAKA,
        ),
        video('Membuat pestisida nabati untuk hama tanaman', 'wn6brfKjavk', 'Mahobi TM', 8),
        drill('Latihan · Penyemprotan', [
          ask(
            'Waktu penyemprotan yang dianjurkan adalah',
            [
              'Pagi sebelum jam 9 atau sore setelah jam 4',
              'Siang saat matahari terik',
              'Saat angin kencang',
            ],
            0,
            'Angin tenang dan penguapan rendah membuat semprotan sampai ke sasaran.',
          ),
          ask(
            'Sebelum dipakai ke seluruh kebun, pestisida nabati sebaiknya',
            [
              'Diuji dulu pada beberapa tanaman',
              'Langsung dipakai penuh',
              'Dicampur dengan pupuk daun',
            ],
            0,
            'Uji kecil mencegah kerugian besar kalau larutannya ternyata terlalu pekat.',
          ),
          ask(
            'Tenggang waktu sebelum panen pada label pestisida menunjukkan',
            [
              'Lama menunggu sebelum buah aman dipanen',
              'Umur simpan pestisida',
              'Jarak semprot dari tanaman',
            ],
            0,
            'Memanen sebelum tenggang waktu berarti buah masih membawa residu.',
          ),
        ]),
      ],
      quiz: [
        ask(
          'Antraknosa menyebar paling cepat pada kondisi',
          ['Musim hujan dan pertanaman rapat', 'Musim kemarau panjang', 'Tanah berpasir kering'],
          0,
        ),
        ask(
          'Uji gelas air pada potongan batang dipakai untuk memastikan',
          ['Layu bakteri', 'Kekurangan kalium', 'Serangan tungau'],
          0,
        ),
        ask(
          'Alat pelindung minimal saat menyemprot adalah',
          [
            'Masker, sarung tangan, dan pakaian lengan panjang',
            'Cukup topi',
            'Tidak perlu apa-apa untuk bahan nabati',
          ],
          0,
        ),
        ask(
          'Rotasi tanaman menghindari menanam cabai berurutan dengan',
          ['Tomat dan terong', 'Padi', 'Jagung'],
          0,
        ),
        ask(
          'Larutan induk pestisida nabati bawang putih diencerkan dengan perbandingan sekitar',
          [
            '50 ml larutan dalam 950 ml air',
            '1 liter larutan dalam 1 liter air',
            'Tidak perlu diencerkan',
          ],
          0,
        ),
      ],
    },
    // ---------------------------------------------------------------- Unit 7
    {
      title: 'Unit 7 · Panen & Pasca Panen',
      lessons: [
        card(
          'Memetik pada waktu dan cara yang benar',
          [
            h('Pagi hari, dengan tangkainya'),
            p(
              'Panen dilakukan pagi hari setelah embun kering. Pada waktu itu bobot buah sedang optimal dan buah tidak layu terkena panas.',
            ),
            p(
              'Petik beserta tangkai buahnya. Buah bertangkai lebih tahan simpan dan tidak mudah terinfeksi lewat bekas patahan. Gunakan tangan yang bersih, atau gunting bila tangkainya liat.',
            ),
            p(
              'Cabai rawit dipanen mulai umur 75 sampai 90 hari, lalu berulang setiap 3 sampai 4 hari. Panen rutin justru merangsang tanaman terus berbunga.',
            ),
            p(
              'Petik juga buah yang busuk atau terserang penyakit, tapi pisahkan wadahnya. Membiarkannya di pohon menahan pembungaan dan menyebarkan penyakit.',
            ),
            tip(
              'Pakai sarung tangan',
              'Minyak pedas pada cabai rawit bisa membuat kulit perih berjam-jam, terutama saat panen banyak.',
            ),
          ],
          'Dinas Pertanian dan Pangan Kabupaten Demak, Penanganan Panen Tanaman Cabai',
        ),
        card(
          'Sortasi, pengemasan, dan menjual',
          [
            h('Yang menentukan harga setelah panen'),
            p(
              'Segera setelah panen, lakukan sortasi: pisahkan buah mulus dari buah cacat, terlalu tua, atau terserang penyakit. Buah campur menurunkan harga seluruh keranjang.',
            ),
            p(
              'Jangan menumpuk cabai terlalu lama dalam karung. Kalau panen saat musim hujan atau kelembapan tinggi, keluarkan dari karung begitu sampai dan angin-anginkan di tempat teduh.',
            ),
            p(
              'Kemas dalam keranjang berlubang atau karung jaring, jangan plastik rapat. Cabai yang tidak bisa bernapas cepat berkeringat lalu membusuk.',
            ),
            p(
              'Untuk penjualan, kumpulkan panen bersama tetangga agar volumenya cukup untuk pembeli yang lebih besar. Harga cabai bergerak cepat, jadi periksa harga sebelum sepakat.',
            ),
            keliru(
              'Sering keliru',
              'Mencuci cabai sebelum dijual supaya terlihat bersih. Air yang tertinggal di permukaan mempercepat pembusukan selama pengangkutan.',
            ),
          ],
          'Pustaka Kementan, Penanganan Pasca Panen Cabai',
        ),
        video(
          'Panduan lengkap cabai sampai masa panen',
          'r2gUM2Rn9U4',
          'HERI PETANI INDONESIA',
          14,
        ),
        drill('Latihan · Panen dan pasca panen', [
          ask(
            'Waktu panen cabai yang dianjurkan adalah',
            ['Pagi hari setelah embun kering', 'Siang saat terik', 'Malam hari'],
            0,
            'Bobot buah optimal dan buah tidak cepat layu.',
          ),
          ask(
            'Cabai dipetik beserta tangkainya karena',
            [
              'Lebih tahan simpan dan tidak mudah terinfeksi',
              'Beratnya bertambah',
              'Warnanya lebih merah',
            ],
            0,
            'Bekas patahan tanpa tangkai menjadi jalan masuk pembusukan.',
          ),
          ask(
            'Interval panen cabai rawit umumnya',
            ['Setiap hari', 'Setiap 3 sampai 4 hari', 'Sebulan sekali'],
            1,
            'Panen rutin merangsang tanaman terus membentuk bunga baru.',
          ),
          ask(
            'Mengemas cabai dalam plastik rapat berisiko karena',
            [
              'Buah berkeringat lalu membusuk',
              'Buah kehilangan rasa pedas',
              'Buah menjadi terlalu kering',
            ],
            0,
            'Cabai tetap bernapas setelah dipanen, jadi kemasannya harus berlubang.',
          ),
        ]),
      ],
    },
  ],
  finalTest: [
    ask(
      'Kebutuhan kalium pada cabai paling tinggi saat',
      ['Fase semai', 'Fase pengisian buah', 'Sehari setelah pindah tanam'],
      1,
    ),
    ask(
      'Tunas air yang dibuang adalah tunas yang tumbuh',
      ['Di bawah percabangan Y', 'Di pucuk tanaman', 'Pada tangkai buah'],
      0,
    ),
    ask(
      'Daun muda keriting ke bawah, menebal, dan berwarna cokelat mengilap mengarah ke serangan',
      ['Tungau', 'Ulat', 'Bakteri'],
      0,
    ),
    ask(
      'Vektor penular virus kuning keriting pada cabai adalah',
      ['Kutu kebul', 'Belalang', 'Semut'],
      0,
    ),
    ask(
      'Antraknosa pada cabai disebabkan oleh',
      ['Jamur Colletotrichum', 'Virus gemini', 'Kekurangan air'],
      0,
    ),
    ask(
      'Layu yang terjadi mendadak dengan daun masih hijau lebih mengarah pada',
      ['Layu bakteri', 'Layu fusarium', 'Kekurangan nitrogen'],
      0,
    ),
    ask(
      'Rotasi bahan aktif pestisida dilakukan supaya',
      ['Hama tidak menjadi kebal', 'Harga lebih murah', 'Tanaman lebih tinggi'],
      0,
    ),
    ask(
      'Panen cabai sebaiknya dilakukan',
      [
        'Pagi setelah embun kering, beserta tangkai',
        'Siang hari tanpa tangkai',
        'Malam hari dengan gunting',
      ],
      0,
    ),
    ask(
      'Setelah panen, tindakan pertama yang menentukan harga adalah',
      ['Sortasi memisahkan buah cacat', 'Mencuci semua buah', 'Menumpuk dalam karung sehari'],
      0,
    ),
    ask(
      'Buah cabai yang terserang penyakit sebaiknya',
      [
        'Tetap dipetik tapi dipisahkan dan dimusnahkan',
        'Dibiarkan di pohon',
        'Dicampur agar bobot bertambah',
      ],
      0,
    ),
  ],
};
