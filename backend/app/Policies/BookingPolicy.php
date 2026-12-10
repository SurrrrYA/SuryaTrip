<?php

namespace App\Policies;

use App\Models\Booking;
use App\Models\User;

class BookingPolicy
{
    /**
     * Determine whether the user can view the booking.
     */
    public function view(User $user, Booking $booking): bool
    {
        return $user->isAdmin() || $user->id === $booking->user_id;
    }

    /**
     * Determine whether the user can cancel the booking.
     */
    public function cancel(User $user, Booking $booking): bool
    {
        if ($user->isAdmin()) {
            return true;
        }

        return $user->id === $booking->user_id && $booking->status === 'pending_payment';
    }

    /**
     * Determine whether the user can initiate payment.
     */
    public function pay(User $user, Booking $booking): bool
    {
        return $user->id === $booking->user_id && $booking->status === 'pending_payment';
    }
}
