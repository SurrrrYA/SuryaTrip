<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Booking extends Model
{
    use HasFactory;

    protected $fillable = [
        'booking_code',
        'user_id',
        'departure_id',
        'participants_count',
        'unit_price_snapshot',
        'total_amount',
        'status',
        'expires_at',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'participants_count' => 'integer',
            'unit_price_snapshot' => 'decimal:2',
            'total_amount' => 'decimal:2',
            'expires_at' => 'datetime',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function departure()
    {
        return $this->belongsTo(Departure::class);
    }

    public function participants()
    {
        return $this->hasMany(BookingParticipant::class);
    }

    public function payments()
    {
        return $this->hasMany(Payment::class);
    }

    public function latestPayment()
    {
        return $this->hasOne(Payment::class)->latestOfMany();
    }

    public function checkAndMarkExpired(): bool
    {
        if ($this->status === 'pending_payment' && now()->greaterThan($this->expires_at)) {
            $this->update(['status' => 'expired']);
            return true;
        }

        return false;
    }
}
