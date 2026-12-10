<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Departure extends Model
{
    use HasFactory;

    protected $fillable = [
        'tour_package_id',
        'departure_date',
        'booking_deadline',
        'price_per_person',
        'capacity',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'departure_date' => 'date',
            'booking_deadline' => 'datetime',
            'price_per_person' => 'decimal:2',
            'capacity' => 'integer',
        ];
    }

    public function tourPackage()
    {
        return $this->belongsTo(TourPackage::class);
    }

    public function bookings()
    {
        return $this->hasMany(Booking::class);
    }

    /**
     * Active bookings holding capacity:
     * - confirmed bookings
     * - pending_payment bookings that have not yet expired
     */
    public function getBookedSeatsAttribute(): int
    {
        return (int) $this->bookings()
            ->where(function ($query) {
                $query->where('status', 'confirmed')
                    ->orWhere(function ($q) {
                        $q->where('status', 'pending_payment')
                          ->where('expires_at', '>', now());
                    });
            })
            ->sum('participants_count');
    }

    public function getRemainingSeatsAttribute(): int
    {
        $booked = $this->booked_seats;
        return max(0, (int) $this->capacity - $booked);
    }

    public function isAvailable(int $requestedSeats = 1): bool
    {
        if ($this->status !== 'open') {
            return false;
        }

        if (now()->greaterThan($this->booking_deadline)) {
            return false;
        }

        return $this->remaining_seats >= $requestedSeats;
    }
}
