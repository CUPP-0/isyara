import { count, eq, inArray, sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  achievements,
  animations,
  categories,
  dailyMissions,
  lessons,
  profileSettings,
  questionOptions,
  questions,
  shopItems,
  units,
  userEquippedItems,
  userInventory,
  users,
  userStats,
  vocabularies,
} from './schema.ts';

let seedPromise: Promise<void> | null = null;
let seededDone = false;

export async function ensureSeeded(): Promise<void> {
  if (seededDone) return;
  if (!seedPromise) {
    seedPromise = runSeed().finally(() => {
      seedPromise = null;
    });
  }
  await seedPromise;
}

async function runSeed(): Promise<void> {
  try {
    await ensureShopSeeded();

    const existingUnits = await db.select({ total: count() }).from(units);
    if ((existingUnits[0]?.total ?? 0) > 0) {
      seededDone = true;
      return;
    }

    const insertedCategories = await db
      .insert(categories)
      .values([
        {
          slug: 'salam-sapaan',
          name: 'Salam & Sapaan',
          description: 'Ungkapan pembuka percakapan sehari-hari dalam BISINDO.',
          sortOrder: 1,
        },
        {
          slug: 'perkenalan-angka',
          name: 'Perkenalan & Angka',
          description: 'Memperkenalkan diri, angka dasar, dan huruf abjad BISINDO.',
          sortOrder: 2,
        },
        {
          slug: 'keluarga',
          name: 'Keluarga',
          description: 'Kosakata anggota keluarga inti dan kerabat.',
          sortOrder: 3,
        },
        {
          slug: 'kehidupan-harian',
          name: 'Kehidupan Sehari-hari',
          description: 'Makanan, minuman, aktivitas harian, tempat, dan waktu.',
          sortOrder: 4,
        },
        {
          slug: 'perasaan-kebutuhan',
          name: 'Perasaan & Kebutuhan',
          description: 'Menyatakan emosi, kondisi, dan kebutuhan penting.',
          sortOrder: 5,
        },
        {
          slug: 'percakapan',
          name: 'Percakapan Dasar',
          description: 'Kalimat tanya, jawaban, dan dialog ringan yang ramah.',
          sortOrder: 6,
        },
      ])
      .onDuplicateKeyUpdate({ set: { id: sql`id` } });

    const allCats = await db.select().from(categories);
    const catBySlug = Object.fromEntries(allCats.map((c) => [c.slug, c.id]));

    const animRecords = await db
      .insert(animations)
      .values([
        {
          code: 'bisindo_halo',
          title: 'BISINDO: Halo',
          gesturePreset: 'halo',
          durationSec: 3,
          isValidated: true,
          validatorName: 'Tim Pengajar BISINDO ISYARA',
          validationNotes: 'Telapak tangan kanan terbuka melambai lembut sejajar bahu dengan kontak mata.',
        },
        {
          code: 'bisindo_terima_kasih',
          title: 'BISINDO: Terima Kasih',
          gesturePreset: 'terima_kasih',
          durationSec: 3,
          isValidated: true,
          validatorName: 'Tim Pengajar BISINDO ISYARA',
          validationNotes: 'Ujung jari menyentuh dagu lalu bergerak maju datar ke depan.',
        },
        {
          code: 'bisindo_maaf',
          title: 'BISINDO: Maaf',
          gesturePreset: 'maaf',
          durationSec: 3,
          isValidated: true,
          validatorName: 'Tim Pengajar BISINDO ISYARA',
          validationNotes: 'Tangan mengepal lembut memutar searah jarum jam di depan dada.',
        },
        {
          code: 'bisindo_nama_saya',
          title: 'BISINDO: Nama Saya',
          gesturePreset: 'nama_saya',
          durationSec: 4,
          isValidated: true,
          validatorName: 'Tim Pengajar BISINDO ISYARA',
          validationNotes: 'Menunjuk dada lalu dua jari kanan mengetuk dua jari kiri secara menyilang.',
        },
        {
          code: 'bisindo_angka_satu',
          title: 'BISINDO: Angka Satu',
          gesturePreset: 'angka_satu',
          durationSec: 2,
          isValidated: true,
          validatorName: 'Tim Pengajar BISINDO ISYARA',
          validationNotes: 'Jari telunjuk kanan tegak ke atas, jari lain terlipat rapi.',
        },
        {
          code: 'bisindo_angka_lima',
          title: 'BISINDO: Angka Lima',
          gesturePreset: 'angka_lima',
          durationSec: 2,
          isValidated: true,
          validatorName: 'Tim Pengajar BISINDO ISYARA',
          validationNotes: 'Kelima jari terbuka lebar menghadap depan dengan jarak merata.',
        },
        {
          code: 'bisindo_ibu',
          title: 'BISINDO: Ibu',
          gesturePreset: 'ibu',
          durationSec: 3,
          isValidated: true,
          validatorName: 'Tim Pengajar BISINDO ISYARA',
          validationNotes: 'Ibu jari menyentuh dagu dengan telapak tangan terbuka lembut.',
        },
        {
          code: 'bisindo_ayah',
          title: 'BISINDO: Ayah',
          gesturePreset: 'ayah',
          durationSec: 3,
          isValidated: true,
          validatorName: 'Tim Pengajar BISINDO ISYARA',
          validationNotes: 'Ibu jari menyentuh dahi kanan dengan jari lain terbuka ke atas.',
        },
        {
          code: 'bisindo_makan',
          title: 'BISINDO: Makan',
          gesturePreset: 'makan',
          durationSec: 3,
          isValidated: true,
          validatorName: 'Tim Pengajar BISINDO ISYARA',
          validationNotes: 'Ujung jari menguncup bergerak mendekati mulut dua kali.',
        },
        {
          code: 'bisindo_minum',
          title: 'BISINDO: Minum',
          gesturePreset: 'minum',
          durationSec: 3,
          isValidated: true,
          validatorName: 'Tim Pengajar BISINDO ISYARA',
          validationNotes: 'Tangan membentuk huruf C seperti menggenggam gelas lalu miring ke mulut.',
        },
        {
          code: 'bisindo_rumah',
          title: 'BISINDO: Rumah',
          gesturePreset: 'rumah',
          durationSec: 3,
          isValidated: true,
          validatorName: 'Tim Pengajar BISINDO ISYARA',
          validationNotes: 'Kedua telapak tangan miring bertemu di puncak membentuk atap rumah.',
        },
        {
          code: 'bisindo_senang',
          title: 'BISINDO: Senang',
          gesturePreset: 'senang',
          durationSec: 3,
          isValidated: true,
          validatorName: 'Tim Pengajar BISINDO ISYARA',
          validationNotes: 'Telapak tangan mengusap dada naik ke atas bergantian sambil tersenyum.',
        },
        {
          code: 'bisindo_tolong',
          title: 'BISINDO: Tolong',
          gesturePreset: 'tolong',
          durationSec: 3,
          isValidated: true,
          validatorName: 'Tim Pengajar BISINDO ISYARA',
          validationNotes: 'Kepalan tangan kanan di atas telapak kiri diangkat bersama ke depan.',
        },
        {
          code: 'bisindo_apa_kabar',
          title: 'BISINDO: Apa Kabar',
          gesturePreset: 'apa_kabar',
          durationSec: 3,
          isValidated: true,
          validatorName: 'Tim Pengajar BISINDO ISYARA',
          validationNotes: 'Kedua tangan terbuka di depan dada digerakkan ringan disertai ekspresi bertanya.',
        },
        {
          code: 'bisindo_kantor_pending',
          title: 'BISINDO: Kantor (Menunggu Validasi)',
          gesturePreset: 'unvalidated',
          durationSec: 3,
          isValidated: false,
          validatorName: null,
          validationNotes: 'Menunggu perekaman dan verifikasi penutur Tuli BISINDO.',
        },
      ])
      .onDuplicateKeyUpdate({ set: { id: sql`id` } });

    const allAnims = await db.select().from(animations);
    const animByCode = Object.fromEntries(allAnims.map((a) => [a.code, a.id]));

    const vocabData = [
      {
        categoryId: catBySlug['salam-sapaan'],
        animationId: animByCode['bisindo_halo'],
        word: 'Halo',
        meaning: 'Sapaan ramah saat bertemu seseorang',
        pronunciationHint: 'HA-lo',
        gestureGuide: 'Angkat tangan kanan sejajar bahu dengan telapak terbuka ke depan, lalu lambaikan ke kiri dan kanan.',
        handshapeNotes: 'Telapak tangan terbuka (5 jari rapat atau sedikit renggang), ekspresi wajah ramah.',
        exampleSentence: 'Halo, selamat pagi teman!',
        difficulty: 'beginner',
      },
      {
        categoryId: catBySlug['salam-sapaan'],
        animationId: animByCode['bisindo_terima_kasih'],
        word: 'Terima Kasih',
        meaning: 'Ungkapan rasa syukur atau apresiasi',
        pronunciationHint: 'te-RI-ma KA-sih',
        gestureGuide: 'Tempelkan ujung jari tangan kanan pada dagu, lalu gerakkan ke depan secara mendatar.',
        handshapeNotes: 'Telapak tangan datar menghadap ke arah wajah saat awal gerakan.',
        exampleSentence: 'Terima kasih sudah membantu saya.',
        difficulty: 'beginner',
      },
      {
        categoryId: catBySlug['salam-sapaan'],
        animationId: animByCode['bisindo_maaf'],
        word: 'Maaf',
        meaning: 'Meminta maaf atau menyatakan penyesalan',
        pronunciationHint: 'ma-AF',
        gestureGuide: 'Kepalkan tangan kanan dengan lembut di depan dada, lalu putar melingkar perlahan.',
        handshapeNotes: 'Tangan kanan mengepal (bentuk A/S), ekspresi wajah tulus.',
        exampleSentence: 'Maaf, saya datang terlambat.',
        difficulty: 'beginner',
      },
      {
        categoryId: catBySlug['perkenalan-angka'],
        animationId: animByCode['bisindo_nama_saya'],
        word: 'Nama Saya',
        meaning: 'Memperkenalkan identitas diri',
        pronunciationHint: 'NA-ma SA-ya',
        gestureGuide: 'Tunjuk dada dengan jari telunjuk kanan, lalu ketukkan jari telunjuk & tengah kanan pada jari kiri.',
        handshapeNotes: 'Konfigurasi dua jari lurus menyilang dengan sudut 90 derajat.',
        exampleSentence: 'Halo, nama saya Raka.',
        difficulty: 'beginner',
      },
      {
        categoryId: catBySlug['perkenalan-angka'],
        animationId: animByCode['bisindo_angka_satu'],
        word: 'Satu (1)',
        meaning: 'Bilangan angka satu',
        pronunciationHint: 'SA-tu',
        gestureGuide: 'Angkat jari telunjuk kanan tegak ke atas sementara jari lainnya tertekuk.',
        handshapeNotes: 'Punggung tangan menghadap depan atau telapak ke lawan bicara.',
        exampleSentence: 'Saya punya satu buku.',
        difficulty: 'beginner',
      },
      {
        categoryId: catBySlug['perkenalan-angka'],
        animationId: animByCode['bisindo_angka_lima'],
        word: 'Lima (5)',
        meaning: 'Bilangan angka lima',
        pronunciationHint: 'LI-ma',
        gestureGuide: 'Buka seluruh lima jari tangan kanan tegak menghadap depan.',
        handshapeNotes: 'Kelima jari renggang alami dan stabil.',
        exampleSentence: 'Kelas dimulai pukul lima sore.',
        difficulty: 'beginner',
      },
      {
        categoryId: catBySlug['keluarga'],
        animationId: animByCode['bisindo_ibu'],
        word: 'Ibu',
        meaning: 'Orang tua perempuan',
        pronunciationHint: 'I-bu',
        gestureGuide: 'Buka telapak tangan kanan dan sentuhkan ujung ibu jari pada dagu dengan lembut.',
        handshapeNotes: 'Jari-jari terbuka mengarah ke atas, gerakan dua ketukan ringan.',
        exampleSentence: 'Ibu sedang memasak di dapur.',
        difficulty: 'beginner',
      },
      {
        categoryId: catBySlug['keluarga'],
        animationId: animByCode['bisindo_ayah'],
        word: 'Ayah',
        meaning: 'Orang tua laki-laki',
        pronunciationHint: 'A-yah',
        gestureGuide: 'Buka telapak tangan kanan dan sentuhkan ujung ibu jari pada dahi bagian kanan.',
        handshapeNotes: 'Posisi tangan serupa isyarat Ibu namun ditempatkan di area dahi.',
        exampleSentence: 'Ayah berangkat bekerja pagi ini.',
        difficulty: 'beginner',
      },
      {
        categoryId: catBySlug['kehidupan-harian'],
        animationId: animByCode['bisindo_makan'],
        word: 'Makan',
        meaning: 'Aktivitas mengonsumsi makanan',
        pronunciationHint: 'MA-kan',
        gestureGuide: 'Kuncupkan kelima ujung jari tangan kanan, lalu arahkan ke depan mulut dua kali.',
        handshapeNotes: 'Ujung ibu jari dan empat jari lainnya bertemu rapat.',
        exampleSentence: 'Ayo kita makan siang bersama.',
        difficulty: 'beginner',
      },
      {
        categoryId: catBySlug['kehidupan-harian'],
        animationId: animByCode['bisindo_minum'],
        word: 'Minum',
        meaning: 'Aktivitas mengonsumsi air atau minuman',
        pronunciationHint: 'MI-num',
        gestureGuide: 'Bentuk tangan kanan melengkung seperti huruf C memegang gelas, lalu miringkan ke arah mulut.',
        handshapeNotes: 'Gerakan memiringkan pergelangan tangan secara halus.',
        exampleSentence: 'Saya ingin minum air putih.',
        difficulty: 'beginner',
      },
      {
        categoryId: catBySlug['kehidupan-harian'],
        animationId: animByCode['bisindo_rumah'],
        word: 'Rumah',
        meaning: 'Tempat tinggal atau hunian',
        pronunciationHint: 'RU-mah',
        gestureGuide: 'Pertemukan ujung jari kedua telapak tangan di atas membentuk sudut atap, lalu turunkan ke sisi dinding.',
        handshapeNotes: 'Kedua tangan datar dan simetris.',
        exampleSentence: 'Rumah saya dekat taman kota.',
        difficulty: 'beginner',
      },
      {
        categoryId: catBySlug['kehidupan-harian'],
        animationId: animByCode['bisindo_kantor_pending'],
        word: 'Kantor',
        meaning: 'Tempat bekerja atau gedung perkantoran',
        pronunciationHint: 'KAN-tor',
        gestureGuide: 'Isyarat sedang dalam proses validasi video dan 3D oleh tim penutur BISINDO.',
        handshapeNotes: 'Menunggu konfirmasi variasi regional standar.',
        exampleSentence: 'Kakak bekerja di kantor pusat.',
        difficulty: 'intermediate',
      },
      {
        categoryId: catBySlug['perasaan-kebutuhan'],
        animationId: animByCode['bisindo_senang'],
        word: 'Senang',
        meaning: 'Perasaan gembira dan bahagia',
        pronunciationHint: 'SE-nang',
        gestureGuide: 'Usapkan telapak tangan ke arah atas di depan dada secara lembut dengan wajah ceria.',
        handshapeNotes: 'Ekspresi wajah sangat penting untuk menegaskan emosi bahagia.',
        exampleSentence: 'Saya sangat senang belajar BISINDO.',
        difficulty: 'beginner',
      },
      {
        categoryId: catBySlug['perasaan-kebutuhan'],
        animationId: animByCode['bisindo_tolong'],
        word: 'Tolong',
        meaning: 'Meminta bantuan kepada orang lain',
        pronunciationHint: 'TO-long',
        gestureGuide: 'Letakkan kepalan tangan kanan (ibu jari menghadap atas) di atas telapak tangan kiri, lalu angkat bersama.',
        handshapeNotes: 'Telapak kiri berfungsi sebagai penopang datar.',
        exampleSentence: 'Tolong tunjukkan arah stasiun.',
        difficulty: 'beginner',
      },
      {
        categoryId: catBySlug['percakapan'],
        animationId: animByCode['bisindo_apa_kabar'],
        word: 'Apa Kabar',
        meaning: 'Menanyakan keadaan seseorang',
        pronunciationHint: 'A-pa KA-bar',
        gestureGuide: 'Arahkan kedua telapak tangan terbuka di depan dada dengan gerakan memutar ringan serta alis terangkat.',
        handshapeNotes: 'Ekspresi non-manual (alis terangkat) menandakan kalimat tanya.',
        exampleSentence: 'Halo teman, apa kabar hari ini?',
        difficulty: 'beginner',
      },
    ];

    const insertedVocabIds = await db.insert(vocabularies).values(vocabData).$returningId();
    const insertedVocabs = await db.select().from(vocabularies).where(inArray(vocabularies.id, insertedVocabIds.map((row) => row.id)));
    const vocabByWord = Object.fromEntries(insertedVocabs.map((v) => [v.word, v.id]));

    const insertedUnitIds = await db
      .insert(units)
      .values([
        {
          categoryId: catBySlug['salam-sapaan'],
          title: 'Unit 1: Pengenalan',
          subtitle: 'Salam, Perkenalan, Angka, dan Keluarga',
          description:
            'Bangun fondasi komunikasi BISINDO dari sapaan ramah hingga mengenal anggota keluarga.',
          coverImage: '/src/assets/images/unit_pengenalan_cover_1796802563252.jpg',
          accentColor: 'blue',
          sortOrder: 1,
          isPublished: true,
        },
        {
          categoryId: catBySlug['kehidupan-harian'],
          title: 'Unit 2: Kehidupan Sehari-hari',
          subtitle: 'Makanan, Minuman, Tempat, dan Waktu',
          description:
            'Kuasai kosakata esensial untuk aktivitas harian di rumah, meja makan, dan lingkungan sekitar.',
          coverImage: '/src/assets/images/unit_harian_cover_1796802564066.jpg',
          accentColor: 'green',
          sortOrder: 2,
          isPublished: true,
        },
        {
          categoryId: catBySlug['percakapan'],
          title: 'Unit 3: Komunikasi',
          subtitle: 'Pertanyaan, Perasaan, dan Percakapan',
          description:
            'Ekspresikan perasaan, minta bantuan, dan rangkai percakapan sederhana dengan percaya diri.',
          coverImage: '/src/assets/images/unit_komunikasi_cover_1796802562867.jpg',
          accentColor: 'yellow',
          sortOrder: 3,
          isPublished: true,
        },
      ])
      .$returningId();
    const insertedUnits = await db.select().from(units).where(inArray(units.id, insertedUnitIds.map((row) => row.id)));

    const unit1Id = insertedUnits[0].id;
    const unit2Id = insertedUnits[1].id;
    const unit3Id = insertedUnits[2].id;

    const insertedLessonIds = await db
      .insert(lessons)
      .values([
        {
          unitId: unit1Id,
          title: 'Salam dan Sapaan',
          description: 'Pelajari Halo, Terima Kasih, dan Maaf dalam BISINDO.',
          xpReward: 20,
          sortOrder: 1,
          estimatedMinutes: 3,
          isPublished: true,
        },
        {
          unitId: unit1Id,
          title: 'Perkenalan Diri',
          description: 'Sebutkan nama dan sapa lawan bicara dengan tepat.',
          xpReward: 25,
          sortOrder: 2,
          estimatedMinutes: 4,
          isPublished: true,
        },
        {
          unitId: unit1Id,
          title: 'Angka & Alfabet Dasar',
          description: 'Bedakan bentuk tangan angka satu dan angka lima.',
          xpReward: 25,
          sortOrder: 3,
          estimatedMinutes: 4,
          isPublished: true,
        },
        {
          unitId: unit1Id,
          title: 'Keluarga',
          description: 'Pahami perbedaan posisi isyarat Ibu dan Ayah.',
          xpReward: 30,
          sortOrder: 4,
          estimatedMinutes: 4,
          isPublished: true,
        },
        {
          unitId: unit2Id,
          title: 'Makanan dan Minuman',
          description: 'Ekspresikan aktivitas makan dan minum sehari-hari.',
          xpReward: 25,
          sortOrder: 1,
          estimatedMinutes: 4,
          isPublished: true,
        },
        {
          unitId: unit2Id,
          title: 'Tempat dan Aktivitas',
          description: 'Kenali isyarat Rumah dan kosakata aktivitas.',
          xpReward: 30,
          sortOrder: 2,
          estimatedMinutes: 4,
          isPublished: true,
        },
        {
          unitId: unit2Id,
          title: 'Waktu dan Rutinitas',
          description: 'Rangkai kosakata harian dalam konteks waktu.',
          xpReward: 30,
          sortOrder: 3,
          estimatedMinutes: 5,
          isPublished: true,
        },
        {
          unitId: unit3Id,
          title: 'Pertanyaan & Jawaban',
          description: 'Gunakan ekspresi non-manual untuk bertanya Apa Kabar.',
          xpReward: 30,
          sortOrder: 1,
          estimatedMinutes: 4,
          isPublished: true,
        },
        {
          unitId: unit3Id,
          title: 'Perasaan & Kebutuhan',
          description: 'Sampaikan rasa senang atau minta tolong dengan sopan.',
          xpReward: 35,
          sortOrder: 2,
          estimatedMinutes: 5,
          isPublished: true,
        },
        {
          unitId: unit3Id,
          title: 'Percakapan Sederhana',
          description: 'Susun kalimat percakapan lengkap dalam BISINDO.',
          xpReward: 40,
          sortOrder: 3,
          estimatedMinutes: 5,
          isPublished: true,
        },
      ])
      .$returningId();
    const insertedLessons = await db.select().from(lessons).where(inArray(lessons.id, insertedLessonIds.map((row) => row.id)));

    const lessonByTitle = Object.fromEntries(insertedLessons.map((l) => [l.title, l.id]));

    const createQuestion = async (q: {
      lessonId: number;
      vocabularyId?: number;
      questionType: string;
      promptText: string;
      hintText: string;
      correctAnswer: string;
      sortOrder: number;
      options: { label: string; value: string; isCorrect: boolean }[];
    }) => {
      const [insertedQId] = await db.insert(questions)
        .values({
          lessonId: q.lessonId,
          vocabularyId: q.vocabularyId ?? null,
          questionType: q.questionType,
          promptText: q.promptText,
          hintText: q.hintText,
          correctAnswer: q.correctAnswer,
          sortOrder: q.sortOrder,
        })
        .$returningId();
        const [insertedQ] = await db.select().from(questions).where(eq(questions.id, insertedQId.id));

      if (q.options.length > 0) {
        await db.insert(questionOptions).values(
          q.options.map((opt, idx) => ({
            questionId: insertedQ.id,
            label: opt.label,
            value: opt.value,
            isCorrect: opt.isCorrect,
            sortOrder: idx + 1,
          })),
        );
      }
    };

    // Lesson 1: Salam dan Sapaan
    const l1 = lessonByTitle['Salam dan Sapaan'];
    await createQuestion({
      lessonId: l1,
      vocabularyId: vocabByWord['Halo'],
      questionType: 'guess_meaning',
      promptText: 'Perhatikan demonstrasi 3D di atas. Apa arti gerakan BISINDO tersebut?',
      hintText: 'Gerakan melambaikan telapak tangan terbuka sejajar bahu.',
      correctAnswer: 'Halo',
      sortOrder: 1,
      options: [
        { label: 'Halo', value: 'Halo', isCorrect: true },
        { label: 'Maaf', value: 'Maaf', isCorrect: false },
        { label: 'Makan', value: 'Makan', isCorrect: false },
        { label: 'Rumah', value: 'Rumah', isCorrect: false },
      ],
    });
    await createQuestion({
      lessonId: l1,
      vocabularyId: vocabByWord['Terima Kasih'],
      questionType: 'multiple_choice',
      promptText: 'Gerakan tangan dari dagu mengarah maju ke depan menandakan kata apa?',
      hintText: 'Digunakan untuk mengungkapkan apresiasi.',
      correctAnswer: 'Terima Kasih',
      sortOrder: 2,
      options: [
        { label: 'Apa Kabar', value: 'Apa Kabar', isCorrect: false },
        { label: 'Terima Kasih', value: 'Terima Kasih', isCorrect: true },
        { label: 'Tolong', value: 'Tolong', isCorrect: false },
        { label: 'Senang', value: 'Senang', isCorrect: false },
      ],
    });
    await createQuestion({
      lessonId: l1,
      vocabularyId: vocabByWord['Maaf'],
      questionType: 'match_word',
      promptText: 'Cocokkan penjelasan bentuk tangan berikut dengan kosakata BISINDO yang sesuai: "Tangan mengepal memutar lembut di depan dada."',
      hintText: 'Dilakukan dengan ekspresi tulus.',
      correctAnswer: 'Maaf',
      sortOrder: 3,
      options: [
        { label: 'Maaf', value: 'Maaf', isCorrect: true },
        { label: 'Halo', value: 'Halo', isCorrect: false },
        { label: 'Ibu', value: 'Ibu', isCorrect: false },
        { label: 'Lima', value: 'Lima', isCorrect: false },
      ],
    });
    await createQuestion({
      lessonId: l1,
      vocabularyId: vocabByWord['Terima Kasih'],
      questionType: 'arrange_words',
      promptText: 'Susun kata berikut menjadi ungkapan terima kasih yang benar:',
      hintText: 'Klik potongan kata secara berurutan.',
      correctAnswer: 'Halo Terima Kasih',
      sortOrder: 4,
      options: [
        { label: 'Terima', value: 'Terima', isCorrect: false },
        { label: 'Halo', value: 'Halo', isCorrect: false },
        { label: 'Kasih', value: 'Kasih', isCorrect: false },
      ],
    });

    // Lesson 2: Perkenalan Diri
    const l2 = lessonByTitle['Perkenalan Diri'];
    await createQuestion({
      lessonId: l2,
      vocabularyId: vocabByWord['Nama Saya'],
      questionType: 'guess_meaning',
      promptText: 'Amati gerakan avatar 3D. Frasa perkenalan apa yang sedang diperagakan?',
      hintText: 'Menunjuk dada diikuti ketukan dua jari.',
      correctAnswer: 'Nama Saya',
      sortOrder: 1,
      options: [
        { label: 'Nama Saya', value: 'Nama Saya', isCorrect: true },
        { label: 'Apa Kabar', value: 'Apa Kabar', isCorrect: false },
        { label: 'Rumah Saya', value: 'Rumah Saya', isCorrect: false },
        { label: 'Terima Kasih', value: 'Terima Kasih', isCorrect: false },
      ],
    });
    await createQuestion({
      lessonId: l2,
      vocabularyId: vocabByWord['Halo'],
      questionType: 'choose_illustration',
      promptText: 'Pilih deskripsi posisi tangan yang paling tepat untuk menyapa "Halo":',
      hintText: 'Fokus pada posisi bahu dan keterbukaan jari.',
      correctAnswer: 'Telapak terbuka melambai sejajar bahu',
      sortOrder: 2,
      options: [
        { label: 'Telapak terbuka melambai sejajar bahu', value: 'Telapak terbuka melambai sejajar bahu', isCorrect: true },
        { label: 'Kepalan memutar di depan dada', value: 'Kepalan memutar di depan dada', isCorrect: false },
        { label: 'Ibu jari menyentuh dahi kanan', value: 'Ibu jari menyentuh dahi kanan', isCorrect: false },
        { label: 'Jari menguncup ke arah mulut', value: 'Jari menguncup ke arah mulut', isCorrect: false },
      ],
    });
    await createQuestion({
      lessonId: l2,
      vocabularyId: vocabByWord['Nama Saya'],
      questionType: 'arrange_words',
      promptText: 'Susun kalimat perkenalan diri berikut dengan benar:',
      hintText: 'Mulai dengan sapaan lalu kenalkan nama.',
      correctAnswer: 'Halo Nama Saya Raka',
      sortOrder: 3,
      options: [
        { label: 'Saya', value: 'Saya', isCorrect: false },
        { label: 'Raka', value: 'Raka', isCorrect: false },
        { label: 'Halo', value: 'Halo', isCorrect: false },
        { label: 'Nama', value: 'Nama', isCorrect: false },
      ],
    });

    // Lesson 3: Angka & Alfabet Dasar
    const l3 = lessonByTitle['Angka & Alfabet Dasar'];
    await createQuestion({
      lessonId: l3,
      vocabularyId: vocabByWord['Satu (1)'],
      questionType: 'guess_meaning',
      promptText: 'Angka berapakah yang ditunjukkan oleh avatar BISINDO di atas?',
      hintText: 'Hanya jari telunjuk yang tegak.',
      correctAnswer: 'Satu (1)',
      sortOrder: 1,
      options: [
        { label: 'Satu (1)', value: 'Satu (1)', isCorrect: true },
        { label: 'Lima (5)', value: 'Lima (5)', isCorrect: false },
        { label: 'Tiga (3)', value: 'Tiga (3)', isCorrect: false },
        { label: 'Sepuluh (10)', value: 'Sepuluh (10)', isCorrect: false },
      ],
    });
    await createQuestion({
      lessonId: l3,
      vocabularyId: vocabByWord['Lima (5)'],
      questionType: 'recognize_vocab',
      promptText: 'Mengangkat kelima jari terbuka menghadap ke depan menunjukkan bilangan:',
      hintText: 'Semua jari tangan kanan direntangkan.',
      correctAnswer: 'Lima (5)',
      sortOrder: 2,
      options: [
        { label: 'Lima (5)', value: 'Lima (5)', isCorrect: true },
        { label: 'Satu (1)', value: 'Satu (1)', isCorrect: false },
        { label: 'Dua (2)', value: 'Dua (2)', isCorrect: false },
        { label: 'Empat (4)', value: 'Empat (4)', isCorrect: false },
      ],
    });

    // Lesson 4: Keluarga
    const l4 = lessonByTitle['Keluarga'];
    await createQuestion({
      lessonId: l4,
      vocabularyId: vocabByWord['Ibu'],
      questionType: 'guess_meaning',
      promptText: 'Ibu jari menyentuh dagu dengan telapak terbuka adalah isyarat untuk:',
      hintText: 'Area wajah bagian bawah.',
      correctAnswer: 'Ibu',
      sortOrder: 1,
      options: [
        { label: 'Ibu', value: 'Ibu', isCorrect: true },
        { label: 'Ayah', value: 'Ayah', isCorrect: false },
        { label: 'Rumah', value: 'Rumah', isCorrect: false },
        { label: 'Senang', value: 'Senang', isCorrect: false },
      ],
    });
    await createQuestion({
      lessonId: l4,
      vocabularyId: vocabByWord['Ayah'],
      questionType: 'multiple_choice',
      promptText: 'Di mana letak sentuhan ibu jari saat mengisyaratkan kata "Ayah"?',
      hintText: 'Bandingkan dengan posisi kata Ibu yang berada di dagu.',
      correctAnswer: 'Dahi bagian kanan',
      sortOrder: 2,
      options: [
        { label: 'Dahi bagian kanan', value: 'Dahi bagian kanan', isCorrect: true },
        { label: 'Dagu bawah', value: 'Dagu bawah', isCorrect: false },
        { label: 'Bahu kiri', value: 'Bahu kiri', isCorrect: false },
        { label: 'Tengah dada', value: 'Tengah dada', isCorrect: false },
      ],
    });

    // Lesson 5: Makanan dan Minuman
    const l5 = lessonByTitle['Makanan dan Minuman'];
    await createQuestion({
      lessonId: l5,
      vocabularyId: vocabByWord['Makan'],
      questionType: 'guess_meaning',
      promptText: 'Ujung jari menguncup mendekati mulut menandakan kata apa?',
      hintText: 'Aktivitas saat lapar.',
      correctAnswer: 'Makan',
      sortOrder: 1,
      options: [
        { label: 'Makan', value: 'Makan', isCorrect: true },
        { label: 'Minum', value: 'Minum', isCorrect: false },
        { label: 'Maaf', value: 'Maaf', isCorrect: false },
        { label: 'Rumah', value: 'Rumah', isCorrect: false },
      ],
    });
    await createQuestion({
      lessonId: l5,
      vocabularyId: vocabByWord['Minum'],
      questionType: 'choose_illustration',
      promptText: 'Bentuk tangan menyerupai huruf C yang dimiringkan ke mulut menggambarkan kata:',
      hintText: 'Bayangkan sedang memegang gelas air.',
      correctAnswer: 'Minum',
      sortOrder: 2,
      options: [
        { label: 'Minum', value: 'Minum', isCorrect: true },
        { label: 'Makan', value: 'Makan', isCorrect: false },
        { label: 'Tolong', value: 'Tolong', isCorrect: false },
        { label: 'Halo', value: 'Halo', isCorrect: false },
      ],
    });

    // Lesson 6: Tempat dan Aktivitas
    const l6 = lessonByTitle['Tempat dan Aktivitas'];
    await createQuestion({
      lessonId: l6,
      vocabularyId: vocabByWord['Rumah'],
      questionType: 'guess_meaning',
      promptText: 'Kedua tangan bertemu di atas membentuk sudut segitiga merupakan isyarat untuk:',
      hintText: 'Menyerupai bentuk atap tempat tinggal.',
      correctAnswer: 'Rumah',
      sortOrder: 1,
      options: [
        { label: 'Rumah', value: 'Rumah', isCorrect: true },
        { label: 'Sekolah', value: 'Sekolah', isCorrect: false },
        { label: 'Makan', value: 'Makan', isCorrect: false },
        { label: 'Ayah', value: 'Ayah', isCorrect: false },
      ],
    });
    await createQuestion({
      lessonId: l6,
      vocabularyId: vocabByWord['Rumah'],
      questionType: 'arrange_words',
      promptText: 'Susun kalimat aktivitas berikut dengan tepat:',
      hintText: 'Subjek diikuti kata kerja lalu tempat.',
      correctAnswer: 'Ibu Makan Di Rumah',
      sortOrder: 2,
      options: [
        { label: 'Rumah', value: 'Rumah', isCorrect: false },
        { label: 'Ibu', value: 'Ibu', isCorrect: false },
        { label: 'Di', value: 'Di', isCorrect: false },
        { label: 'Makan', value: 'Makan', isCorrect: false },
      ],
    });

    // Lesson 7: Waktu dan Rutinitas
    const l7 = lessonByTitle['Waktu dan Rutinitas'];
    await createQuestion({
      lessonId: l7,
      vocabularyId: vocabByWord['Lima (5)'],
      questionType: 'multiple_choice',
      promptText: 'Dalam kalimat "Makan pukul lima di rumah", isyarat angka mana yang digunakan?',
      hintText: 'Membuka seluruh jari pada satu tangan.',
      correctAnswer: 'Lima (5)',
      sortOrder: 1,
      options: [
        { label: 'Lima (5)', value: 'Lima (5)', isCorrect: true },
        { label: 'Satu (1)', value: 'Satu (1)', isCorrect: false },
        { label: 'Maaf', value: 'Maaf', isCorrect: false },
        { label: 'Tolong', value: 'Tolong', isCorrect: false },
      ],
    });
    await createQuestion({
      lessonId: l7,
      vocabularyId: vocabByWord['Minum'],
      questionType: 'recognize_vocab',
      promptText: 'Isyarat yang menggunakan bentuk tangan huruf C saat istirahat siang adalah:',
      hintText: 'Digunakan saat haus.',
      correctAnswer: 'Minum',
      sortOrder: 2,
      options: [
        { label: 'Minum', value: 'Minum', isCorrect: true },
        { label: 'Makan', value: 'Makan', isCorrect: false },
        { label: 'Halo', value: 'Halo', isCorrect: false },
        { label: 'Ibu', value: 'Ibu', isCorrect: false },
      ],
    });

    // Lesson 8: Pertanyaan & Jawaban
    const l8 = lessonByTitle['Pertanyaan & Jawaban'];
    await createQuestion({
      lessonId: l8,
      vocabularyId: vocabByWord['Apa Kabar'],
      questionType: 'guess_meaning',
      promptText: 'Perhatikan gerakan kedua tangan dan ekspresi wajah avatar. Kalimat tanya apa ini?',
      hintText: 'Digunakan untuk menanyakan kondisi teman.',
      correctAnswer: 'Apa Kabar',
      sortOrder: 1,
      options: [
        { label: 'Apa Kabar', value: 'Apa Kabar', isCorrect: true },
        { label: 'Terima Kasih', value: 'Terima Kasih', isCorrect: false },
        { label: 'Nama Saya', value: 'Nama Saya', isCorrect: false },
        { label: 'Senang', value: 'Senang', isCorrect: false },
      ],
    });
    await createQuestion({
      lessonId: l8,
      vocabularyId: vocabByWord['Apa Kabar'],
      questionType: 'multiple_choice',
      promptText: 'Mengapa ekspresi alis penting saat mengisyaratkan "Apa Kabar"?',
      hintText: 'Fungsi ekspresi non-manual dalam BISINDO.',
      correctAnswer: 'Menandakan kalimat pertanyaan',
      sortOrder: 2,
      options: [
        { label: 'Menandakan kalimat pertanyaan', value: 'Menandakan kalimat pertanyaan', isCorrect: true },
        { label: 'Menandakan angka jamak', value: 'Menandakan angka jamak', isCorrect: false },
        { label: 'Menggantikan kata kerja', value: 'Menggantikan kata kerja', isCorrect: false },
        { label: 'Menutup percakapan', value: 'Menutup percakapan', isCorrect: false },
      ],
    });

    // Lesson 9: Perasaan & Kebutuhan
    const l9 = lessonByTitle['Perasaan & Kebutuhan'];
    await createQuestion({
      lessonId: l9,
      vocabularyId: vocabByWord['Senang'],
      questionType: 'guess_meaning',
      promptText: 'Mengusap dada ke arah atas dengan senyum cerah berarti:',
      hintText: 'Menunjukkan emosi positif.',
      correctAnswer: 'Senang',
      sortOrder: 1,
      options: [
        { label: 'Senang', value: 'Senang', isCorrect: true },
        { label: 'Maaf', value: 'Maaf', isCorrect: false },
        { label: 'Tolong', value: 'Tolong', isCorrect: false },
        { label: 'Rumah', value: 'Rumah', isCorrect: false },
      ],
    });
    await createQuestion({
      lessonId: l9,
      vocabularyId: vocabByWord['Tolong'],
      questionType: 'match_word',
      promptText: 'Kepalan tangan kanan di atas telapak kiri lalu diangkat bersama berarti:',
      hintText: 'Saat membutuhkan bantuan seseorang.',
      correctAnswer: 'Tolong',
      sortOrder: 2,
      options: [
        { label: 'Tolong', value: 'Tolong', isCorrect: true },
        { label: 'Terima Kasih', value: 'Terima Kasih', isCorrect: false },
        { label: 'Makan', value: 'Makan', isCorrect: false },
        { label: 'Satu (1)', value: 'Satu (1)', isCorrect: false },
      ],
    });

    // Lesson 10: Percakapan Sederhana
    const l10 = lessonByTitle['Percakapan Sederhana'];
    await createQuestion({
      lessonId: l10,
      vocabularyId: vocabByWord['Apa Kabar'],
      questionType: 'arrange_words',
      promptText: 'Susun percakapan pembuka yang sopan dalam bahasa Indonesia:',
      hintText: 'Sapa lalu tanyakan kabar.',
      correctAnswer: 'Halo Apa Kabar',
      sortOrder: 1,
      options: [
        { label: 'Kabar', value: 'Kabar', isCorrect: false },
        { label: 'Halo', value: 'Halo', isCorrect: false },
        { label: 'Apa', value: 'Apa', isCorrect: false },
      ],
    });
    await createQuestion({
      lessonId: l10,
      vocabularyId: vocabByWord['Senang'],
      questionType: 'recognize_vocab',
      promptText: 'Jika teman bertanya "Apa Kabar?" dan kamu merasa baik-baik saja, isyarat emosi mana yang paling sesuai?',
      hintText: 'Diperagakan di depan dada dengan ekspresi cerah.',
      correctAnswer: 'Senang',
      sortOrder: 2,
      options: [
        { label: 'Senang', value: 'Senang', isCorrect: true },
        { label: 'Maaf', value: 'Maaf', isCorrect: false },
        { label: 'Rumah', value: 'Rumah', isCorrect: false },
        { label: 'Minum', value: 'Minum', isCorrect: false },
      ],
    });

    // Daily missions
    await db
      .insert(dailyMissions)
      .values([
        {
          code: 'daily_1_lesson',
          title: 'Selesaikan 1 Pelajaran',
          description: 'Tuntaskan minimal 1 pelajaran BISINDO hari ini.',
          missionType: 'lessons',
          targetCount: 1,
          xpBonus: 15,
          isActive: true,
        },
        {
          code: 'daily_50_xp',
          title: 'Kumpulkan 50 XP',
          description: 'Raih 50 XP dari sesi belajar dan misi hari ini.',
          missionType: 'xp',
          targetCount: 50,
          xpBonus: 20,
          isActive: true,
        },
        {
          code: 'daily_6_questions',
          title: 'Jawab 6 Soal Benar',
          description: 'Berikan 6 jawaban tepat saat berlatih.',
          missionType: 'questions',
          targetCount: 6,
          xpBonus: 15,
          isActive: true,
        },
      ])
      .onDuplicateKeyUpdate({ set: { id: sql`id` } });

    // Achievements
    await db
      .insert(achievements)
      .values([
        {
          code: 'first_lesson',
          title: 'First Lesson',
          description: 'Menyelesaikan pelajaran BISINDO pertamamu.',
          iconKey: 'award',
          ruleType: 'lessons_completed',
          ruleTarget: 1,
          xpBonus: 20,
        },
        {
          code: 'perfect_score',
          title: 'First Perfect Score',
          description: 'Menyelesaikan satu pelajaran tanpa satu pun jawaban salah.',
          iconKey: 'sparkles',
          ruleType: 'perfect_lessons',
          ruleTarget: 1,
          xpBonus: 30,
        },
        {
          code: 'streak_3',
          title: '3 Day Streak',
          description: 'Belajar konsisten selama 3 hari berturut-turut.',
          iconKey: 'flame',
          ruleType: 'streak',
          ruleTarget: 3,
          xpBonus: 35,
        },
        {
          code: 'streak_7',
          title: '7 Day Streak',
          description: 'Belajar konsisten selama 7 hari berturut-turut.',
          iconKey: 'crown',
          ruleType: 'streak',
          ruleTarget: 7,
          xpBonus: 75,
        },
        {
          code: 'xp_100',
          title: '100 XP',
          description: 'Mengumpulkan total 100 XP dari aktivitas belajar.',
          iconKey: 'zap',
          ruleType: 'total_xp',
          ruleTarget: 100,
          xpBonus: 25,
        },
        {
          code: 'unit_completed',
          title: 'Unit Completed',
          description: 'Menyelesaikan seluruh pelajaran dalam 1 unit.',
          iconKey: 'trophy',
          ruleType: 'units_completed',
          ruleTarget: 1,
          xpBonus: 50,
        },
      ])
      .onDuplicateKeyUpdate({ set: { id: sql`id` } });

    // Seed community demo learners for leaderboard (passwordHash null -> cannot be logged into)
    const demoLearners = [
      {
        uid: 'demo_raka_pratama',
        email: 'raka.demo@isyara.local',
        username: 'Raka Pratama',
        xp: 280,
        weekly: 140,
        streak: 6,
      },
      {
        uid: 'demo_siti_rahma',
        email: 'siti.demo@isyara.local',
        username: 'Siti Rahmawati',
        xp: 220,
        weekly: 110,
        streak: 4,
      },
      {
        uid: 'demo_bima_nugroho',
        email: 'bima.demo@isyara.local',
        username: 'Bima Nugroho',
        xp: 165,
        weekly: 85,
        streak: 3,
      },
    ];

    for (const learner of demoLearners) {
      const [uId] = await db.insert(users)
        .values({
          uid: learner.uid,
          email: learner.email,
          username: learner.username,
          passwordHash: null,
          role: 'user',
          dailyGoalXp: 50,
        })
        .onDuplicateKeyUpdate({ set: { id: sql`id` } })
        .$returningId();
      const [u] = await db.select().from(users).where(eq(users.uid, learner.uid));

      if (u) {
        await db
          .insert(userStats)
          .values({
            userId: u.id,
            totalXp: learner.xp,
            availableXp: learner.xp,
            totalXpSpent: 0,
            weeklyXp: learner.weekly,
            level: Math.max(1, Math.floor(learner.xp / 100) + 1),
            currentStreak: learner.streak,
            longestStreak: learner.streak,
            hearts: 5,
            maxHearts: 5,
          })
          .onDuplicateKeyUpdate({ set: { id: sql`id` } });
      }
    }

    seededDone = true;
  } catch (err) {
    console.error('Seed error:', err);
  }
}

export async function ensureShopSeeded(): Promise<void> {
  const existingShop = await db.select({ total: count() }).from(shopItems);
  if ((existingShop[0]?.total ?? 0) > 0) return;

  const catalog = [
    // A. Avatar
    {
      name: 'Default Otter',
      slug: 'avatar-default-otter',
      description: 'Maskot berang-berang ramah khas ISYARA yang siap menemani latihan BISINDO.',
      category: 'avatar',
      rarity: 'common',
      priceXp: 0,
      presetKey: 'otter_classic',
      metadataJson: JSON.stringify({ bg: '#EBF4FF', accent: '#1E88E5', mood: 'happy' }),
      isActive: true,
      isLimited: false,
      isFeatured: false,
    },
    {
      name: 'Cute Cat',
      slug: 'avatar-cute-cat',
      description: 'Kucing oranye manis dengan ekspresi antusias setiap belajar kosakata baru.',
      category: 'avatar',
      rarity: 'common',
      priceXp: 50,
      presetKey: 'cute_cat',
      metadataJson: JSON.stringify({ bg: '#FFF7ED', accent: '#EA580C' }),
      isActive: true,
      isLimited: false,
      isFeatured: false,
    },
    {
      name: 'Panda Pintar',
      slug: 'avatar-panda',
      description: 'Panda hitam-putih kalem penggemar kosakata keluarga & sapaan.',
      category: 'avatar',
      rarity: 'rare',
      priceXp: 90,
      presetKey: 'panda',
      metadataJson: JSON.stringify({ bg: '#F0FDF4', accent: '#16A34A' }),
      isActive: true,
      isLimited: false,
      isFeatured: false,
    },
    {
      name: 'Penguin Ceria',
      slug: 'avatar-penguin',
      description: 'Penguin biru ceria dengan syal kuning hangat.',
      category: 'avatar',
      rarity: 'rare',
      priceXp: 110,
      presetKey: 'penguin',
      metadataJson: JSON.stringify({ bg: '#EFF6FF', accent: '#2563EB' }),
      isActive: true,
      isLimited: false,
      isFeatured: false,
    },
    {
      name: 'Rubah Gesit',
      slug: 'avatar-fox',
      description: 'Rubah merah cerdik yang cepat menguasai tantangan kuis BISINDO.',
      category: 'avatar',
      rarity: 'epic',
      priceXp: 160,
      presetKey: 'fox',
      metadataJson: JSON.stringify({ bg: '#FEF2F2', accent: '#DC2626' }),
      isActive: true,
      isLimited: false,
      isFeatured: false,
    },
    {
      name: 'Beruang Cokelat',
      slug: 'avatar-bear',
      description: 'Beruang lembut yang setia menjaga streak belajar harianmu.',
      category: 'avatar',
      rarity: 'rare',
      priceXp: 100,
      presetKey: 'bear',
      metadataJson: JSON.stringify({ bg: '#FEFCE8', accent: '#CA8A04' }),
      isActive: true,
      isLimited: false,
      isFeatured: false,
    },
    {
      name: 'Limited Golden Otter',
      slug: 'avatar-golden-otter',
      description: 'Edisi terbatas maskot berang-berang emas berkilau untuk pembelajar berdedikasi.',
      category: 'avatar',
      rarity: 'legendary',
      priceXp: 350,
      presetKey: 'golden_otter',
      metadataJson: JSON.stringify({ bg: '#FEF9C3', accent: '#D97706' }),
      isActive: true,
      isLimited: true,
      isFeatured: true,
    },

    // B. Avatar Frames
    {
      name: 'Basic Blue Frame',
      slug: 'frame-basic-blue',
      description: 'Bingkai biru bersih yang membingkai avatar dengan rapi.',
      category: 'frame',
      rarity: 'common',
      priceXp: 40,
      presetKey: 'blue_solid',
      metadataJson: JSON.stringify({ borderColor: '#1E88E5' }),
      isActive: true,
      isLimited: false,
      isFeatured: false,
    },
    {
      name: 'Golden Frame',
      slug: 'frame-golden',
      description: 'Bingkai emas mengkilap beraksen mahkota kecil.',
      category: 'frame',
      rarity: 'epic',
      priceXp: 140,
      presetKey: 'golden_ring',
      metadataJson: JSON.stringify({ borderColor: '#EAB308' }),
      isActive: true,
      isLimited: false,
      isFeatured: false,
    },
    {
      name: 'Rainbow Frame',
      slug: 'frame-rainbow',
      description: 'Lingkaran spektrum warna ceria yang melambangkan inklusivitas.',
      category: 'frame',
      rarity: 'epic',
      priceXp: 180,
      presetKey: 'rainbow_ring',
      metadataJson: JSON.stringify({}),
      isActive: true,
      isLimited: false,
      isFeatured: false,
    },
    {
      name: 'Neon Cyber Frame',
      slug: 'frame-neon',
      description: 'Bingkai bercahaya cyan-elektrik bergaya futuristik.',
      category: 'frame',
      rarity: 'rare',
      priceXp: 120,
      presetKey: 'neon_cyan',
      metadataJson: JSON.stringify({ borderColor: '#06B6D4' }),
      isActive: true,
      isLimited: false,
      isFeatured: false,
    },
    {
      name: 'Animated Pulse Frame',
      slug: 'frame-animated-pulse',
      description: 'Bingkai berputar halus dengan kilau biru-hijau dinamis.',
      category: 'frame',
      rarity: 'legendary',
      priceXp: 260,
      presetKey: 'animated_spin',
      metadataJson: JSON.stringify({}),
      isActive: true,
      isLimited: false,
      isFeatured: false,
    },
    {
      name: 'Mythic Aurora Frame',
      slug: 'frame-legendary-aurora',
      description: 'Bingkai aurora tertinggi dengan kilau prismatik beranimasi.',
      category: 'frame',
      rarity: 'mythic',
      priceXp: 450,
      presetKey: 'mythic_aurora',
      metadataJson: JSON.stringify({}),
      isActive: true,
      isLimited: true,
      isFeatured: true,
    },

    // C. Profile Background
    {
      name: 'Blue Sky',
      slug: 'bg-blue-sky',
      description: 'Langit biru cerah dengan awan lembut khas pagi hari.',
      category: 'background',
      rarity: 'common',
      priceXp: 60,
      presetKey: 'blue_sky',
      metadataJson: JSON.stringify({ from: '#38BDF8', to: '#1E88E5' }),
      isActive: true,
      isLimited: false,
      isFeatured: false,
    },
    {
      name: 'Ocean Breeze',
      slug: 'bg-ocean',
      description: 'Nuansa laut biru Nusantara yang menenangkan dan segar.',
      category: 'background',
      rarity: 'rare',
      priceXp: 100,
      presetKey: 'ocean',
      metadataJson: JSON.stringify({ from: '#0284C7', to: '#0F766E' }),
      isActive: true,
      isLimited: false,
      isFeatured: false,
    },
    {
      name: 'Emerald Forest',
      slug: 'bg-forest',
      description: 'Hutan tropis hijau asri penuh energi alami.',
      category: 'background',
      rarity: 'rare',
      priceXp: 110,
      presetKey: 'forest',
      metadataJson: JSON.stringify({ from: '#16A34A', to: '#065F46' }),
      isActive: true,
      isLimited: false,
      isFeatured: false,
    },
    {
      name: 'Night Galaxy',
      slug: 'bg-night-galaxy',
      description: 'Hamparan langit malam penuh bintang dan nebula indigo.',
      category: 'background',
      rarity: 'epic',
      priceXp: 190,
      presetKey: 'night_galaxy',
      metadataJson: JSON.stringify({ from: '#0F172A', to: '#312E81' }),
      isActive: true,
      isLimited: false,
      isFeatured: true,
    },
    {
      name: 'Candy World',
      slug: 'bg-candy-world',
      description: 'Dunia pastel manis berwarna merah muda, mint, dan lemon.',
      category: 'background',
      rarity: 'epic',
      priceXp: 175,
      presetKey: 'candy_world',
      metadataJson: JSON.stringify({ from: '#F472B6', to: '#FB923C' }),
      isActive: true,
      isLimited: false,
      isFeatured: false,
    },
    {
      name: 'Cosmic Space Odyssey',
      slug: 'bg-space',
      description: 'Latar luar angkasa beranimasi dengan aurora kosmik.',
      category: 'background',
      rarity: 'legendary',
      priceXp: 300,
      presetKey: 'animated_space',
      metadataJson: JSON.stringify({ from: '#0B1120', to: '#4338CA' }),
      isActive: true,
      isLimited: false,
      isFeatured: false,
    },

    // D. Profile Decorations
    {
      name: 'Floating Stars',
      slug: 'deco-floating-stars',
      description: 'Bintang-bintang kuning mungil melayang di sekitar kartu profil.',
      category: 'decoration',
      rarity: 'common',
      priceXp: 70,
      presetKey: 'floating_stars',
      metadataJson: JSON.stringify({ symbol: 'star' }),
      isActive: true,
      isLimited: false,
      isFeatured: false,
    },
    {
      name: 'Golden Sparkles',
      slug: 'deco-sparkles',
      description: 'Kilauan cahaya lembut berkedip di sudut banner profil.',
      category: 'decoration',
      rarity: 'rare',
      priceXp: 115,
      presetKey: 'sparkles',
      metadataJson: JSON.stringify({ symbol: 'sparkle' }),
      isActive: true,
      isLimited: false,
      isFeatured: false,
    },
    {
      name: 'Soft Clouds',
      slug: 'deco-clouds',
      description: 'Awan putih melayang tenang menghiasi tepian banner.',
      category: 'decoration',
      rarity: 'common',
      priceXp: 65,
      presetKey: 'clouds',
      metadataJson: JSON.stringify({ symbol: 'cloud' }),
      isActive: true,
      isLimited: false,
      isFeatured: false,
    },
    {
      name: 'Mini Otter Companion',
      slug: 'deco-mini-mascot',
      description: 'Stiker mini berang-berang melambai manis di sudut profilmu.',
      category: 'decoration',
      rarity: 'epic',
      priceXp: 195,
      presetKey: 'mini_mascot',
      metadataJson: JSON.stringify({ symbol: 'otter' }),
      isActive: true,
      isLimited: false,
      isFeatured: false,
    },
    {
      name: 'Floating Hearts',
      slug: 'deco-floating-hearts',
      description: 'Hati hangat melayang untuk merayakan semangat belajar inklusif.',
      category: 'decoration',
      rarity: 'rare',
      priceXp: 120,
      presetKey: 'floating_hearts',
      metadataJson: JSON.stringify({ symbol: 'heart' }),
      isActive: true,
      isLimited: false,
      isFeatured: false,
    },

    // E. Profile Effects
    {
      name: 'Soft Glow Effect',
      slug: 'effect-glow',
      description: 'Pendaran cahaya biru lembut di sekeliling kartu profil.',
      category: 'effect',
      rarity: 'rare',
      priceXp: 110,
      presetKey: 'glow_blue',
      metadataJson: JSON.stringify({ color: '#38BDF8' }),
      isActive: true,
      isLimited: false,
      isFeatured: false,
    },
    {
      name: 'Neon Aura Effect',
      slug: 'effect-neon',
      description: 'Efek pendaran neon elektrik biru-ungu di bingkai profil.',
      category: 'effect',
      rarity: 'epic',
      priceXp: 170,
      presetKey: 'neon_aura',
      metadataJson: JSON.stringify({ color: '#06B6D4' }),
      isActive: true,
      isLimited: false,
      isFeatured: false,
    },
    {
      name: 'Golden Aura',
      slug: 'effect-golden-aura',
      description: 'Aura keemasan hangat yang memancarkan prestasi tinggi.',
      category: 'effect',
      rarity: 'legendary',
      priceXp: 280,
      presetKey: 'golden_aura',
      metadataJson: JSON.stringify({ color: '#FACC15' }),
      isActive: true,
      isLimited: false,
      isFeatured: false,
    },
    {
      name: 'Rainbow Animated Border',
      slug: 'effect-rainbow-aura',
      description: 'Efek batas profil pelangi beranimasi penuh warna.',
      category: 'effect',
      rarity: 'mythic',
      priceXp: 420,
      presetKey: 'rainbow_border',
      metadataJson: JSON.stringify({}),
      isActive: true,
      isLimited: true,
      isFeatured: false,
    },

    // F. Profile Music (Procedural Original ISYARA Ambient Loops — User-Initiated Play)
    {
      name: 'Lo-Fi Breeze',
      slug: 'music-lofi-breeze',
      description: 'Melodi lo-fi hangat bertempo santai untuk menemani pengunjung profilmu.',
      category: 'music',
      rarity: 'rare',
      priceXp: 130,
      presetKey: 'lo_fi_breeze',
      metadataJson: JSON.stringify({ bpm: 78, tone: 'Warm Rhodes' }),
      isActive: true,
      isLimited: false,
      isFeatured: false,
    },
    {
      name: 'Marimba Senja',
      slug: 'music-marimba-senja',
      description: 'Arpeggio marimba ceria bernuansa tropis Nusantara.',
      category: 'music',
      rarity: 'epic',
      priceXp: 185,
      presetKey: 'sunset_marimba',
      metadataJson: JSON.stringify({ bpm: 96, tone: 'Tropical Marimba' }),
      isActive: true,
      isLimited: false,
      isFeatured: false,
    },
    {
      name: 'Starlight Piano',
      slug: 'music-starlight-piano',
      description: 'Dentingan piano lembut penuh ketenangan di malam hari.',
      category: 'music',
      rarity: 'legendary',
      priceXp: 240,
      presetKey: 'starlight_piano',
      metadataJson: JSON.stringify({ bpm: 72, tone: 'Celesta & Piano' }),
      isActive: true,
      isLimited: false,
      isFeatured: false,
    },

    // G. Nameplates & Badges
    {
      name: 'VIP Nameplate',
      slug: 'nameplate-vip',
      description: 'Pelat nama biru-ungu elegan beraksen kilau modern.',
      category: 'nameplate',
      rarity: 'epic',
      priceXp: 150,
      presetKey: 'vip_indigo',
      metadataJson: JSON.stringify({ bg: 'linear-gradient(90deg,#1E88E5,#6366F1)', text: '#FFFFFF' }),
      isActive: true,
      isLimited: false,
      isFeatured: false,
    },
    {
      name: 'Golden Nameplate',
      slug: 'nameplate-golden',
      description: 'Pelat nama emas mewah untuk pembelajar BISINDO unggulan.',
      category: 'nameplate',
      rarity: 'legendary',
      priceXp: 290,
      presetKey: 'golden_plate',
      metadataJson: JSON.stringify({ bg: 'linear-gradient(90deg,#F59E0B,#EAB308,#FDE047)', text: '#422006' }),
      isActive: true,
      isLimited: false,
      isFeatured: false,
    },
    {
      name: 'Special Member Badge',
      slug: 'badge-special-member',
      description: 'Lencana khusus "Special Member" di samping namamu.',
      category: 'badge',
      rarity: 'rare',
      priceXp: 95,
      presetKey: 'special_member',
      metadataJson: JSON.stringify({ label: 'Special Member', color: '#1E88E5' }),
      isActive: true,
      isLimited: false,
      isFeatured: false,
    },
    {
      name: 'Legendary Learner Badge',
      slug: 'badge-legendary-learner',
      description: 'Gelar kehormatan "Legendary Learner" bagi pejuang isyarat.',
      category: 'badge',
      rarity: 'mythic',
      priceXp: 380,
      presetKey: 'legendary_learner',
      metadataJson: JSON.stringify({ label: 'Legendary Learner', color: '#D97706' }),
      isActive: true,
      isLimited: true,
      isFeatured: false,
    },
  ];

  for (const item of catalog) {
    await db.insert(shopItems).values(item).onDuplicateKeyUpdate({ set: { id: sql`id` } });
  }
}

export async function ensureStarterCosmetics(userId: number): Promise<void> {
  const starterRows = await db
    .select()
    .from(shopItems)
    .where(eq(shopItems.slug, 'avatar-default-otter'));
  const starter = starterRows[0];
  if (!starter) return;

  await db
    .insert(userInventory)
    .values({
      userId,
      itemId: starter.id,
      purchasePriceXp: 0,
      source: 'starter',
    })
    .onDuplicateKeyUpdate({ set: { id: sql`id` } });

  const equipped = await db
    .select()
    .from(userEquippedItems)
    .where(eq(userEquippedItems.userId, userId));
  if (!equipped[0]) {
    await db
      .insert(userEquippedItems)
      .values({
        userId,
        avatarItemId: starter.id,
      })
      .onDuplicateKeyUpdate({ set: { id: sql`id` } });
  }

  await db
    .insert(profileSettings)
    .values({
      userId,
      bio: 'Semangat belajar BISINDO bersama ISYARA!',
      isPublic: true,
      musicVolume: 65,
    })
    .onDuplicateKeyUpdate({ set: { id: sql`id` } });
}

export async function ensureUserStats(userId: number) {
  const existing = await db.select().from(userStats).where(eq(userStats.userId, userId));
  await ensureStarterCosmetics(userId);
  if (existing[0]) return existing[0];
  await db.insert(userStats)
    .values({
      userId,
      totalXp: 0,
      availableXp: 0,
      totalXpSpent: 0,
      weeklyXp: 0,
      level: 1,
      currentStreak: 0,
      longestStreak: 0,
      hearts: 5,
      maxHearts: 5,
    })
    .onDuplicateKeyUpdate({ set: { id: sql`id` } })
    .$returningId();
   const [created] = await db.select().from(userStats).where(eq(userStats.userId, userId));
  if (created) return created;
  const fallback = await db.select().from(userStats).where(eq(userStats.userId, userId));
  return fallback[0];
}
