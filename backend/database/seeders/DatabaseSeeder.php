<?php

namespace Database\Seeders;

use App\Models\Booking;
use App\Models\BookingParticipant;
use App\Models\Departure;
use App\Models\Destination;
use App\Models\ItineraryItem;
use App\Models\PackageImage;
use App\Models\Payment;
use App\Models\Review;
use App\Models\TourPackage;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Demo accounts and bookings must never be seeded outside local/testing.
        if (!app()->environment(['local', 'testing'])) {
            $this->command?->warn('Seeder demo dilewati: hanya untuk environment local/testing.');

            return;
        }

        // 1. Users
        $admin = User::create([
            'name' => 'Administrator SuryaTrip',
            'email' => 'admin@suryatrip.com',
            'password' => Hash::make('password123'),
            'role' => 'admin',
            'phone' => '081122334455',
        ]);

        $customer1 = User::create([
            'name' => 'Budi Santoso',
            'email' => 'budi@gmail.com',
            'password' => Hash::make('password123'),
            'role' => 'customer',
            'phone' => '081234567890',
        ]);

        $customer2 = User::create([
            'name' => 'Siti Rahma',
            'email' => 'siti@gmail.com',
            'password' => Hash::make('password123'),
            'role' => 'customer',
            'phone' => '081987654321',
        ]);

        // 2. Destinations
        $destLabuanBajo = Destination::create([
            'name' => 'Labuan Bajo & Pulau Komodo',
            'slug' => 'labuan-bajo',
            'location' => 'Nusa Tenggara Timur',
            'description' => 'Gerbang menuju Taman Nasional Komodo dengan gugusan pulau eksotis, pantai pink legendaris, dan habitat asli kadal purba Komodo.',
            'image_url' => 'https://images.unsplash.com/photo-1518509562904-e7ef99cdcc86?auto=format&fit=crop&w=1200&q=80',
            'status' => 'active',
        ]);

        $destRajaAmpat = Destination::create([
            'name' => 'Kepulauan Raja Ampat',
            'slug' => 'raja-ampat',
            'location' => 'Papua Barat Daya',
            'description' => 'Surga bawah laut dunia dengan keanekaragaman karang terkaya di bumi dan formasi karst zamrud yang memukau.',
            'image_url' => 'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=1200&q=80',
            'status' => 'active',
        ]);

        $destBali = Destination::create([
            'name' => 'Nusa Penida & Bali Selatan',
            'slug' => 'bali-nusa-penida',
            'location' => 'Bali',
            'description' => 'Tebing dramatis Kelingking Beach, birunya Diamond Beach, dan pengalaman snorkeling bersama ikan pari Manta raksasa.',
            'image_url' => 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80',
            'status' => 'active',
        ]);

        $destBromo = Destination::create([
            'name' => 'Gunung Bromo & Kawah Ijen',
            'slug' => 'bromo-ijen',
            'location' => 'Jawa Timur',
            'description' => 'Lautan pasir berbisik Gunung Bromo dan fenomena api biru abadi (Blue Fire) Kawah Ijen yang langka di dunia.',
            'image_url' => 'https://images.unsplash.com/photo-1588668214407-6ea9a6d8c272?auto=format&fit=crop&w=1200&q=80',
            'status' => 'active',
        ]);

        $destJogja = Destination::create([
            'name' => 'Yogyakarta & Borobudur',
            'slug' => 'yogyakarta',
            'location' => 'D.I. Yogyakarta',
            'description' => 'Pusat kebudayaan Jawa yang hangat, kemegahan candi Buddha terbesar di dunia, dan keindahan alam Gunung Merapi.',
            'image_url' => 'https://images.unsplash.com/photo-1596402184320-417e7178b2cd?auto=format&fit=crop&w=1200&q=80',
            'status' => 'active',
        ]);

        $destToba = Destination::create([
            'name' => 'Danau Toba & Pulau Samosir',
            'slug' => 'danau-toba',
            'location' => 'Sumatera Utara',
            'description' => 'Danau vulkanik terbesar di Asia Tenggara dengan keindahan alam perbukitan hijau dan tradisi budaya Batak yang kaya.',
            'image_url' => 'https://images.unsplash.com/photo-1578469550956-0e16b69c6a3d?auto=format&fit=crop&w=1200&q=80',
            'status' => 'active',
        ]);

        // 3. Tour Packages & Itineraries & Departures
        // Package 1: Labuan Bajo
        $pkg1 = TourPackage::create([
            'destination_id' => $destLabuanBajo->id,
            'name' => 'Sailing Komodo Liveaboard 3D2N Luxury Phinisi',
            'slug' => 'sailing-komodo-3d2n-luxury-phinisi',
            'description' => 'Jelajahi keajaiban Taman Nasional Komodo dengan kapal Phinisi semi-luxury. Menginap di kabin ber-AC sambil menikmati pemandangan laut Flores, snorkeling bersama manta ray, dan trekking pulau Padar.',
            'highlights' => [
                'Trekking matahari terbit di Pulau Padar',
                'Melihat komodo liar di Pulau Rinca/Komodo dengan ranger berpengalaman',
                'Berenang di pasir merah muda Pink Beach',
                'Snorkeling bersama Manta Ray di Manta Point',
                'Kamar ber-AC dan hidangan laut segar setiap hari di atas kapal',
            ],
            'inclusions' => [
                'Liveaboard Kapal Phinisi 3D2N (Kabin AC)',
                'Makan 7x selama trip (sarapan, makan siang, makan malam)',
                'Air mineral, teh, dan kopi sepuasnya',
                'Alat snorkeling & pelampung',
                'Dokumentasi drone, mirrorless, dan GoPro underwater',
                'Pemandu wisata bersertifikat & ranger lokal',
            ],
            'exclusions' => [
                'Tiket pesawat PP ke Labuan Bajo (LBJ)',
                'Tiket masuk Taman Nasional Komodo',
                'Pengeluaran pribadi & tips kru kapal',
            ],
            'meeting_point' => 'Bandara Komodo (LBJ) / Pelabuhan Labuan Bajo pk 09:30 WITA',
            'base_price' => 2850000,
            'duration_days' => 3,
            'featured' => true,
            'status' => 'published',
        ]);

        PackageImage::create([
            'tour_package_id' => $pkg1->id,
            'image_path' => 'https://images.unsplash.com/photo-1518509562904-e7ef99cdcc86?auto=format&fit=crop&w=1000&q=80',
            'alt_text' => 'Pulau Padar Labuan Bajo',
            'sort_order' => 1,
            'is_primary' => true,
        ]);
        PackageImage::create([
            'tour_package_id' => $pkg1->id,
            'image_path' => 'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=1000&q=80',
            'alt_text' => 'Pink Beach Komodo',
            'sort_order' => 2,
            'is_primary' => false,
        ]);
        PackageImage::create([
            'tour_package_id' => $pkg1->id,
            'image_path' => 'https://images.unsplash.com/photo-1588668214407-6ea9a6d8c272?auto=format&fit=crop&w=1000&q=80',
            'alt_text' => 'Komodo Dragon',
            'sort_order' => 3,
            'is_primary' => false,
        ]);

        ItineraryItem::create([
            'tour_package_id' => $pkg1->id,
            'day_number' => 1,
            'title' => 'Penjemputan, Pulau Kelor, Menjerite & Sunset Pulau Kalong',
            'description' => 'Penjemputan di hotel/bandara pk 09:00. Berlayar menuju Pulau Kelor untuk trekking singkat dan foto panorama. Snorkeling di spot Menjerite dengan terumbu karang warna-warni. Menjelang senja, bersandar di Pulau Kalong untuk menyaksikan jutaan kelelawar terbang dengan latar langit senja.',
            'sort_order' => 1,
        ]);
        ItineraryItem::create([
            'tour_package_id' => $pkg1->id,
            'day_number' => 2,
            'title' => 'Sunrise Pulau Padar, Pink Beach & Manta Point',
            'description' => 'Trekking subuh menuju puncak Pulau Padar untuk menyaksikan sunrise spektakuler. Santap sarapan di kapal, lalu meluncur ke Pink Beach untuk berenang dan berfoto santai. Siang hari berlayar ke Manta Point & Taka Makassar untuk snorkeling bersama ikan pari manta raksasa.',
            'sort_order' => 2,
        ]);
        ItineraryItem::create([
            'tour_package_id' => $pkg1->id,
            'day_number' => 3,
            'title' => 'Trekking Komodo Pulau Rinca, Pulau Kanawa & Drop Off',
            'description' => 'Mengunjungi habitat asli komodo didampingi ranger profesional. Lanjut berlayar ke Pulau Kanawa dengan air laut sebening kristal dan dermaga kayu estetik. Kembali ke Pelabuhan Labuan Bajo pk 16:00 dan diantar ke hotel/bandara.',
            'sort_order' => 3,
        ]);

        // Departures for Pkg 1
        $dep1 = Departure::create([
            'tour_package_id' => $pkg1->id,
            'departure_date' => Carbon::now()->addDays(7)->toDateString(),
            'booking_deadline' => Carbon::now()->addDays(5)->toDateTimeString(),
            'price_per_person' => 2850000,
            'capacity' => 14,
            'status' => 'open',
        ]);
        $dep2 = Departure::create([
            'tour_package_id' => $pkg1->id,
            'departure_date' => Carbon::now()->addDays(14)->toDateString(),
            'booking_deadline' => Carbon::now()->addDays(12)->toDateTimeString(),
            'price_per_person' => 2850000,
            'capacity' => 16,
            'status' => 'open',
        ]);
        $dep3 = Departure::create([
            'tour_package_id' => $pkg1->id,
            'departure_date' => Carbon::now()->addDays(21)->toDateString(),
            'booking_deadline' => Carbon::now()->addDays(19)->toDateTimeString(),
            'price_per_person' => 2950000,
            'capacity' => 12,
            'status' => 'open',
        ]);

        // Package 2: Raja Ampat
        $pkg2 = TourPackage::create([
            'destination_id' => $destRajaAmpat->id,
            'name' => 'Pesona Raja Ampat Wayag & Pianemo 4D3N Island Hopping',
            'slug' => 'pesona-raja-ampat-wayag-pianemo-4d3n',
            'description' => 'Pengalaman seumur hidup menyusuri ikon kepulauan karang Pianemo dan Wayag. Nikmati snorkeling di perairan jernih dengan ribuan jenis ikan tropis serta keramahtamahan suku lokal.',
            'highlights' => [
                'Pemandangan spektakuler gugusan pulau karang Pianemo (Little Wayag)',
                'Trekking puncak Wayag 2 yang melegenda',
                'Berenang di laguna tersembunyi Telaga Bintang (Star Lagoon)',
                'Snorkeling di Yenbuba Jetty dengan schooling fish yang luar biasa',
                'Menginap di resort tepi pantai pulau Mansuar',
            ],
            'inclusions' => [
                'Akomodasi Cottage/Resort tepi laut 4D3N',
                'Speedboat charter privat selama tur',
                'Makan 3x sehari dengan menu fresh seafood lokal',
                'Tiket masuk / PIN Raja Ampat',
                'Alat snorkeling lengkap & life jacket',
                'Guide lokal Raja Ampat & dokumentasi',
            ],
            'exclusions' => [
                'Tiket pesawat PP ke Sorong (SOQ)',
                'Pengeluaran pribadi di luar program',
                'Tipping pemandu dan kru boat',
            ],
            'meeting_point' => 'Bandara Domine Eduard Osok (SOQ) Sorong pk 08:00 WIT',
            'base_price' => 5750000,
            'duration_days' => 4,
            'featured' => true,
            'status' => 'published',
        ]);

        PackageImage::create([
            'tour_package_id' => $pkg2->id,
            'image_path' => 'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=1000&q=80',
            'alt_text' => 'Pianemo Raja Ampat',
            'sort_order' => 1,
            'is_primary' => true,
        ]);
        PackageImage::create([
            'tour_package_id' => $pkg2->id,
            'image_path' => 'https://images.unsplash.com/photo-1518509562904-e7ef99cdcc86?auto=format&fit=crop&w=1000&q=80',
            'alt_text' => 'Bawah Laut Raja Ampat',
            'sort_order' => 2,
            'is_primary' => false,
        ]);

        ItineraryItem::create([
            'tour_package_id' => $pkg2->id,
            'day_number' => 1,
            'title' => 'Sorong ke Waisai, Check-in Resort & Snorkeling Pasir Timbul',
            'description' => 'Meeting di Bandara Sorong, menyeberang ke Waisai menggunakan express ferry. Check in di resort, makan siang, lalu eksplorasi Pasir Timbul Mansuar yang unik saat air surut.',
            'sort_order' => 1,
        ]);
        ItineraryItem::create([
            'tour_package_id' => $pkg2->id,
            'day_number' => 2,
            'title' => 'Gugusan Pianemo, Telaga Bintang & Homestay Arborek',
            'description' => 'Trekking 320 anak tangga menuju viewpoint utama Pianemo. Melanjutkan ke Telaga Bintang, lalu singgah di Desa Wisata Arborek untuk melihat kerajinan anyaman topi daun pandan dan snorkeling di dermaga.',
            'sort_order' => 2,
        ]);
        ItineraryItem::create([
            'tour_package_id' => $pkg2->id,
            'day_number' => 3,
            'title' => 'Wayag Karst Trekking, Shark Point & Snorkeling Sawinggrai',
            'description' => 'Perjalanan menuju gugusan karst Wayag. Trekking puncak Wayag 2 untuk view terbaik di dunia. Berenang bersama hiu karang jinak di Shark Point dan melihat burung Cendrawasih di Sawinggrai.',
            'sort_order' => 3,
        ]);
        ItineraryItem::create([
            'tour_package_id' => $pkg2->id,
            'day_number' => 4,
            'title' => 'Souvenir Hunting di Sorong & Transfer Bandara',
            'description' => 'Sarapan santai di resort, persiapan check-out, kembali ke Sorong via ferry express. Berburu roti abon gulung khas Sorong dan diantar ke Bandara SOQ.',
            'sort_order' => 4,
        ]);

        $dep4 = Departure::create([
            'tour_package_id' => $pkg2->id,
            'departure_date' => Carbon::now()->addDays(10)->toDateString(),
            'booking_deadline' => Carbon::now()->addDays(7)->toDateTimeString(),
            'price_per_person' => 5750000,
            'capacity' => 10,
            'status' => 'open',
        ]);
        $dep5 = Departure::create([
            'tour_package_id' => $pkg2->id,
            'departure_date' => Carbon::now()->addDays(24)->toDateString(),
            'booking_deadline' => Carbon::now()->addDays(20)->toDateTimeString(),
            'price_per_person' => 5750000,
            'capacity' => 12,
            'status' => 'open',
        ]);

        // Package 3: Nusa Penida Bali
        $pkg3 = TourPackage::create([
            'destination_id' => $destBali->id,
            'name' => 'Eksplorasi Nusa Penida Barat & Snorkeling Manta Bay 2D1N',
            'slug' => 'nusa-penida-manta-bay-2d1n',
            'description' => 'Jelajahi keajaiban Pulau Nusa Penida dari darat dan laut! Kunjungi tebing T-Rex Kelingking Beach, Angel Billabong, Broken Beach, dan rasakan sensasi snorkeling bersama ikan pari manta.',
            'highlights' => [
                'Foto ikonik di Tebing Kelingking T-Rex',
                'Berenang di infinity pool alami Angel Billabong & Broken Beach',
                'Snorkeling 3 spot: Manta Bay, Crystal Bay, dan Gamat Bay',
                'Menginap di hotel resort Nusa Penida berkolam renang',
            ],
            'inclusions' => [
                'Tiket Speedboat PP Sanur - Nusa Penida',
                'Akomodasi Hotel 1 malam bintang 3 (AC + Kolam Renang)',
                'Mobil ber-AC privat + bensin + driver cum guide',
                'Perahu snorkeling & peralatan lengkap',
                'Makan 3x selama trip',
                'Semua tiket masuk objek wisata & retribusi pulau',
            ],
            'exclusions' => [
                'Transportasi dari/ke Pelabuhan Sanur di Bali daratan',
                'Pengeluaran pribadi',
            ],
            'meeting_point' => 'Pelabuhan Sanur, Denpasar pk 07:30 WITA',
            'base_price' => 1250000,
            'duration_days' => 2,
            'featured' => true,
            'status' => 'published',
        ]);

        PackageImage::create([
            'tour_package_id' => $pkg3->id,
            'image_path' => 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1000&q=80',
            'alt_text' => 'Kelingking Beach Nusa Penida',
            'sort_order' => 1,
            'is_primary' => true,
        ]);

        ItineraryItem::create([
            'tour_package_id' => $pkg3->id,
            'day_number' => 1,
            'title' => 'Tur Nusa Penida Barat: Kelingking, Broken Beach & Angel Billabong',
            'description' => 'Naik fast boat dari Sanur ke Nusa Penida. Tur darat menuju Kelingking Beach, Angel Billabong, dan Broken Beach. Menikmati matahari terbenam di Crystal Bay sebelum check in hotel.',
            'sort_order' => 1,
        ]);
        ItineraryItem::create([
            'tour_package_id' => $pkg3->id,
            'day_number' => 2,
            'title' => 'Snorkeling Manta Bay, Diamond Beach & Kembali ke Sanur',
            'description' => 'Pagi hari petualangan snorkeling perahu di Manta Bay dan Gamat Bay. Siang hari kunjungan ke Diamond Beach dan Rumah Pohon Molenteng. Kembali ke pelabuhan dan menyeberang ke Sanur.',
            'sort_order' => 2,
        ]);

        $dep6 = Departure::create([
            'tour_package_id' => $pkg3->id,
            'departure_date' => Carbon::now()->addDays(4)->toDateString(),
            'booking_deadline' => Carbon::now()->addDays(2)->toDateTimeString(),
            'price_per_person' => 1250000,
            'capacity' => 20,
            'status' => 'open',
        ]);
        $dep7 = Departure::create([
            'tour_package_id' => $pkg3->id,
            'departure_date' => Carbon::now()->addDays(11)->toDateString(),
            'booking_deadline' => Carbon::now()->addDays(9)->toDateTimeString(),
            'price_per_person' => 1250000,
            'capacity' => 20,
            'status' => 'open',
        ]);

        // Package 4: Bromo & Ijen
        $pkg4 = TourPackage::create([
            'destination_id' => $destBromo->id,
            'name' => 'Sunrise Bromo & Kawah Ijen Blue Fire Experience 3D2N',
            'slug' => 'sunrise-bromo-kawah-ijen-blue-fire-3d2n',
            'description' => 'Gabungan dua petualangan gunung terpopuler di Indonesia: Jeep 4x4 melintasi lautan pasir Bromo saat fajar serta pendakian malam melihat api biru mistis Kawah Ijen.',
            'highlights' => [
                'Golden Sunrise dari Penanjakan 1 Bromo',
                'Kunjungan Kawah Bromo, Pasir Berbisik, dan Bukit Teletubbies',
                'Jeep 4x4 eksklusif berkapasitas 5-6 orang',
                'Trekking malam Kawah Ijen & melihat Blue Fire alami',
                'Pemandangan danau asam toska terluas di dunia',
            ],
            'inclusions' => [
                'Transportasi AC Malang/Surabaya PP',
                'Jeep 4x4 Bromo',
                'Akomodasi 1 malam di Bromo & 1 malam di Banyuwangi',
                'Tiket masuk TN Bromo Tengger Semeru & TWA Kawah Ijen',
                'Masker gas respirator khusus Ijen & senter kepala',
                'Tour guide berpengalaman',
            ],
            'exclusions' => [
                'Sewa kuda di lautan pasir Bromo',
                'Troli dorong di Kawah Ijen',
                'Makan siang dan malam di luar paket',
            ],
            'meeting_point' => 'Stasiun / Bandara Kota Malang atau Surabaya pk 23:30 WIB',
            'base_price' => 1750000,
            'duration_days' => 3,
            'featured' => true,
            'status' => 'published',
        ]);

        PackageImage::create([
            'tour_package_id' => $pkg4->id,
            'image_path' => 'https://images.unsplash.com/photo-1588668214407-6ea9a6d8c272?auto=format&fit=crop&w=1000&q=80',
            'alt_text' => 'Sunrise Gunung Bromo',
            'sort_order' => 1,
            'is_primary' => true,
        ]);

        ItineraryItem::create([
            'tour_package_id' => $pkg4->id,
            'day_number' => 1,
            'title' => 'Penjemputan Midnight & Eksplorasi Bromo 4x4',
            'description' => 'Penjemputan dari Malang/Surabaya, transfer jeep ke Penanjakan view point. Saksikan sunrise Bromo, jalan ke kawah Bromo, Pasir Berbisik, dan Bukit Teletubbies. Istirahat di hotel.',
            'sort_order' => 1,
        ]);
        ItineraryItem::create([
            'tour_package_id' => $pkg4->id,
            'day_number' => 2,
            'title' => 'Perjalanan ke Banyuwangi via Jalur Pantura/Hutan Baluran',
            'description' => 'Check out dari hotel Bromo, melanjutkan perjalanan menuju Banyuwangi. Singgah di Savana Bekol Taman Nasional Baluran (Africa van Java) untuk foto satwa dan pemandangan.',
            'sort_order' => 2,
        ]);
        ItineraryItem::create([
            'tour_package_id' => $pkg4->id,
            'day_number' => 3,
            'title' => 'Midnight Trekking Blue Fire Ijen & Drop Off Surabaya/Ketapang',
            'description' => 'Pk 00:30 berangkat menuju Paltuding. Mulai pendakian 3 km ke puncak Ijen dan turun ke dasar kawah untuk melihat fenomena Blue Fire. Saksikan sunrise danau belerang toska. Drop off Surabaya/Banyuwangi.',
            'sort_order' => 3,
        ]);

        $dep8 = Departure::create([
            'tour_package_id' => $pkg4->id,
            'departure_date' => Carbon::now()->addDays(8)->toDateString(),
            'booking_deadline' => Carbon::now()->addDays(6)->toDateTimeString(),
            'price_per_person' => 1750000,
            'capacity' => 15,
            'status' => 'open',
        ]);

        // Package 5: Jogja Heritage
        $pkg5 = TourPackage::create([
            'destination_id' => $destJogja->id,
            'name' => 'Cultural Heritage Jogja, Lava Tour Merapi & Sunset Borobudur 3D2N',
            'slug' => 'heritage-jogja-merapi-borobudur-3d2n',
            'description' => 'Jelajahi magisnya kota budaya Yogyakarta. Paduan sempurna antara keagungan Candi Borobudur, keteguhan Candi Prambanan, petualangan Jeep Lava Tour lereng Gunung Merapi, dan kuliner legendaris Gudeg.',
            'highlights' => [
                'Kemegahan Candi Borobudur & Candi Prambanan',
                'Jeep Lava Tour lereng Merapi melintasi bunker Kaliadem',
                'Menyusuri Keraton Ngayogyakarta Hadiningrat & Tamansari Water Castle',
                'Wisata malam jalan Malioboro dan sentra bakpia pathok',
            ],
            'inclusions' => [
                'Transportasi mobil privat AC selama 3 hari',
                'Hotel bintang 3 di kawasan Prawirotaman/Malioboro (2 malam)',
                'Jeep Merapi short trip',
                'Tiket masuk semua objek wisata',
                'Sarapan harian di hotel',
            ],
            'exclusions' => [
                'Tiket kereta api / pesawat ke Jogja',
                'Pengeluaran belanja pribadi',
            ],
            'meeting_point' => 'Stasiun Tugu / Lempuyangan / Bandara YIA Yogyakarta',
            'base_price' => 1450000,
            'duration_days' => 3,
            'featured' => false,
            'status' => 'published',
        ]);

        PackageImage::create([
            'tour_package_id' => $pkg5->id,
            'image_path' => 'https://images.unsplash.com/photo-1596402184320-417e7178b2cd?auto=format&fit=crop&w=1000&q=80',
            'alt_text' => 'Candi Borobudur Yogyakarta',
            'sort_order' => 1,
            'is_primary' => true,
        ]);

        ItineraryItem::create([
            'tour_package_id' => $pkg5->id,
            'day_number' => 1,
            'title' => 'Keraton Yogyakarta, Tamansari & Sunset Prambanan',
            'description' => 'Tiba di Jogja, tour dimulai dari Keraton Jogja dan istana air Tamansari. Sore hari menikmati matahari terbenam dengan siluet megah Candi Prambanan.',
            'sort_order' => 1,
        ]);
        ItineraryItem::create([
            'tour_package_id' => $pkg5->id,
            'day_number' => 2,
            'title' => 'Jeep Lava Tour Merapi & Candi Borobudur',
            'description' => 'Pagi hari memacu adrenalin dengan Jeep terbuka menyusuri bekas aliran lahar dingin Gunung Merapi. Siang hari menuju Candi Borobudur.',
            'sort_order' => 2,
        ]);
        ItineraryItem::create([
            'tour_package_id' => $pkg5->id,
            'day_number' => 3,
            'title' => 'Belanja Oleh-oleh & Antar Stasiun/Bandara',
            'description' => 'Kunjungan ke sentra pembuatan Bakpia Pathok dan batik Beringharjo. Kembali ke stasiun atau bandara untuk kepulangan.',
            'sort_order' => 3,
        ]);

        $dep9 = Departure::create([
            'tour_package_id' => $pkg5->id,
            'departure_date' => Carbon::now()->addDays(5)->toDateString(),
            'booking_deadline' => Carbon::now()->addDays(3)->toDateTimeString(),
            'price_per_person' => 1450000,
            'capacity' => 18,
            'status' => 'open',
        ]);

        // Sample Bookings for customer Budi
        $booking1 = Booking::create([
            'booking_code' => 'ST-20261014-9842',
            'user_id' => $customer1->id,
            'departure_id' => $dep1->id,
            'participants_count' => 2,
            'unit_price_snapshot' => 2850000,
            'total_amount' => 5700000,
            'status' => 'confirmed',
            'expires_at' => Carbon::now()->addHours(2),
            'notes' => 'Peserta vegetarian untuk 1 orang',
        ]);

        BookingParticipant::create([
            'booking_id' => $booking1->id,
            'full_name' => 'Budi Santoso',
            'identity_number' => '3271029482910001',
            'contact' => '081234567890',
            'birth_date' => '1992-05-14',
            'special_requirements' => 'Peserta Utama',
        ]);
        BookingParticipant::create([
            'booking_id' => $booking1->id,
            'full_name' => 'Dewi Lestari',
            'identity_number' => '3271029482910002',
            'contact' => '081234567891',
            'birth_date' => '1994-08-20',
            'special_requirements' => 'Menu Vegetarian',
        ]);

        Payment::create([
            'booking_id' => $booking1->id,
            'provider' => 'suryatrip_sandbox',
            'provider_reference' => 'PAY-ST-9842-SANDBOX',
            'amount' => 5700000,
            'payment_method' => 'qris',
            'status' => 'paid',
            'paid_at' => Carbon::now()->subMinutes(30),
            'raw_event_reference' => 'EVT-SIMULATED-SUCCESS-01',
            'payload' => [
                'transaction_id' => 'TRX-9842',
                'payment_type' => 'qris',
                'gross_amount' => '5700000.00',
                'status_message' => 'Simulated successful transaction by SuryaTrip Sandbox',
            ],
        ]);

        // Sample pending booking for Siti
        $booking2 = Booking::create([
            'booking_code' => 'ST-20261014-3819',
            'user_id' => $customer2->id,
            'departure_id' => $dep6->id,
            'participants_count' => 1,
            'unit_price_snapshot' => 1250000,
            'total_amount' => 1250000,
            'status' => 'pending_payment',
            'expires_at' => Carbon::now()->addHours(2),
            'notes' => 'Harap jemput di lobi hotel Sanur',
        ]);

        BookingParticipant::create([
            'booking_id' => $booking2->id,
            'full_name' => 'Siti Rahma',
            'identity_number' => '3171092837490003',
            'contact' => '081987654321',
            'birth_date' => '1998-11-03',
            'special_requirements' => 'Pelampung ekstra saat snorkeling',
        ]);

        // Sample Reviews
        Review::create([
            'user_id' => $customer1->id,
            'tour_package_id' => $pkg1->id,
            'booking_id' => $booking1->id,
            'rating' => 5,
            'comment' => 'Pengalaman berlayar kapal phinisi terbaik! Kru sangat ramah, makanan berlimpah dan enak, serta pemandangan pulau Padar luar biasa indah.',
        ]);

        Review::create([
            'user_id' => $customer2->id,
            'tour_package_id' => $pkg3->id,
            'booking_id' => null,
            'rating' => 5,
            'comment' => 'Snorkeling ketemu manta ray langsung di depan mata! Sangat tak terlupakan, guide lokalnya sigap mendokumentasikan foto-foto keren bersama SuryaTrip.',
        ]);
    }
}
