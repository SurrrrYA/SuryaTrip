<?php

namespace App\Services;

use App\Models\Booking;
use App\Models\BookingParticipant;
use App\Models\Departure;
use App\Models\User;
use Carbon\Carbon;
use Exception;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class BookingService
{
    /**
     * Create a new booking with row-level locking to prevent overbooking.
     *
     * @param User $user
     * @param int $departureId
     * @param array $participantsData Array of ['full_name' => ..., 'identity_number' => ..., 'contact' => ...]
     * @param string|null $notes
     * @return Booking
     * @throws Exception
     */
    public function createBooking(User $user, int $departureId, array $participantsData, ?string $notes = null): Booking
    {
        $participantsCount = count($participantsData);
        if ($participantsCount < 1) {
            throw new Exception('Pemesanan harus memiliki minimal satu peserta.');
        }

        return DB::transaction(function () use ($user, $departureId, $participantsData, $participantsCount, $notes) {
            // Lock departure row for update to ensure concurrency safety (BR-04)
            $departure = Departure::where('id', $departureId)
                ->lockForUpdate()
                ->first();

            if (! $departure) {
                throw new Exception('Jadwal keberangkatan tidak ditemukan.');
            }

            if ($departure->status !== 'open') {
                throw new Exception('Jadwal keberangkatan ini sedang ditutup atau tidak menerima pesanan baru.');
            }

            if (now()->greaterThan($departure->booking_deadline)) {
                throw new Exception('Batas waktu pemesanan untuk jadwal keberangkatan ini telah berakhir.');
            }

            // Calculate currently held seats within transaction (BR-05)
            // Active seats = confirmed bookings + pending_payment bookings whose expiration is in the future
            $currentlyBookedSeats = (int) Booking::where('departure_id', $departure->id)
                ->where(function ($query) {
                    $query->where('status', 'confirmed')
                        ->orWhere(function ($q) {
                            $q->where('status', 'pending_payment')
                              ->where('expires_at', '>', now());
                        });
                })
                ->lockForUpdate()
                ->sum('participants_count');

            $availableSeats = $departure->capacity - $currentlyBookedSeats;

            if ($availableSeats < $participantsCount) {
                throw new Exception("Sisa kuota tidak mencukupi. Kuota tersisa hanya {$availableSeats} kursi, Anda meminta {$participantsCount} kursi.");
            }

            // Backend price calculation (BR-01)
            $unitPrice = $departure->price_per_person;
            $totalAmount = $unitPrice * $participantsCount;

            // Generate unique, unpredictable booking code (BR-02)
            $bookingCode = $this->generateUniqueBookingCode();

            // Set payment expiration window: 2 hours from booking creation
            $expiresAt = Carbon::now()->addHours(2);

            $booking = Booking::create([
                'booking_code' => $bookingCode,
                'user_id' => $user->id,
                'departure_id' => $departure->id,
                'participants_count' => $participantsCount,
                'unit_price_snapshot' => $unitPrice,
                'total_amount' => $totalAmount,
                'status' => 'pending_payment',
                'expires_at' => $expiresAt,
                'notes' => $notes,
            ]);

            // Save participants
            foreach ($participantsData as $pData) {
                BookingParticipant::create([
                    'booking_id' => $booking->id,
                    'full_name' => $pData['full_name'],
                    'identity_number' => $pData['identity_number'] ?? null,
                    'contact' => $pData['contact'] ?? null,
                    'birth_date' => $pData['birth_date'] ?? null,
                    'special_requirements' => $pData['special_requirements'] ?? null,
                ]);
            }

            return $booking->load(['departure.tourPackage', 'participants']);
        });
    }

    /**
     * Generate unique booking code format: TN-YYYYMMDD-XXXX
     */
    protected function generateUniqueBookingCode(): string
    {
        do {
            $randomString = strtoupper(Str::random(4));
            $dateString = Carbon::now()->format('Ymd');
            $code = "ST-{$dateString}-{$randomString}";
        } while (Booking::where('booking_code', $code)->exists());

        return $code;
    }

    /**
     * Check and expire pending bookings that have passed their expiration time
     */
    public function expirePendingBookings(): int
    {
        $expiredCount = Booking::where('status', 'pending_payment')
            ->where('expires_at', '<=', now())
            ->update(['status' => 'expired']);

        return $expiredCount;
    }
}
