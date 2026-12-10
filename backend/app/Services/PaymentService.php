<?php

namespace App\Services;

use App\Models\Booking;
use App\Models\Payment;
use Carbon\Carbon;
use Exception;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class PaymentService
{
    /**
     * Initialize a sandbox payment for a pending booking.
     */
    public function initiatePayment(Booking $booking, string $paymentMethod = 'qris'): Payment
    {
        if ($booking->status !== 'pending_payment') {
            throw new Exception("Pemesanan ini tidak dalam status menunggu pembayaran (status saat ini: {$booking->status}).");
        }

        if (now()->greaterThan($booking->expires_at)) {
            $booking->update(['status' => 'expired']);
            throw new Exception("Batas waktu pembayaran untuk pemesanan ini telah kedaluwarsa.");
        }

        // Look for existing pending payment or create new one
        $payment = Payment::where('booking_id', $booking->id)
            ->where('status', 'pending')
            ->first();

        if (! $payment) {
            $reference = 'PAY-' . $booking->booking_code . '-' . strtoupper(Str::random(6));

            $payment = Payment::create([
                'booking_id' => $booking->id,
                'provider' => 'suryatrip_sandbox',
                'provider_reference' => $reference,
                'amount' => $booking->total_amount,
                'payment_method' => $paymentMethod,
                'status' => 'pending',
                'payload' => [
                    'checkout_url' => "/checkout/sandbox/{$reference}",
                    'virtual_account' => '88019' . rand(10000000, 99999999),
                    'qris_string' => "00020101021226610014ID.LINKAJA.WWW011893600918000000000002030005104000053033605802ID5915SuryaTrip Travel6007Jakarta62070703A016304" . strtoupper(Str::random(4)),
                    'merchant_name' => 'SuryaTrip Travel Indonesia',
                ],
            ]);
        }

        return $payment;
    }

    /**
     * Process sandbox payment notification / webhook with idempotency check (BR-07, BR-06).
     *
     * @param string $providerReference
     * @param string $status ('paid', 'failed', 'expired')
     * @param string|null $rawEventReference
     * @param array $payload
     * @return Payment
     * @throws Exception
     */
    public function processWebhook(string $providerReference, string $status, ?string $rawEventReference = null, array $payload = []): Payment
    {
        return DB::transaction(function () use ($providerReference, $status, $rawEventReference, $payload) {
            $payment = Payment::where('provider_reference', $providerReference)
                ->lockForUpdate()
                ->first();

            if (! $payment) {
                throw new Exception("Transaksi pembayaran dengan referensi {$providerReference} tidak ditemukan.");
            }

            // Idempotency: if payment is already processed with same status, return early (BR-07)
            if ($payment->status === $status) {
                return $payment;
            }

            // If payment is already paid, do not downgrade to pending or expired
            if ($payment->status === 'paid' && $status !== 'paid') {
                return $payment;
            }

            $booking = Booking::where('id', $payment->booking_id)
                ->lockForUpdate()
                ->first();

            if ($status === 'paid') {
                $payment->update([
                    'status' => 'paid',
                    'paid_at' => Carbon::now(),
                    'raw_event_reference' => $rawEventReference ?? ('EVT-' . Str::uuid()),
                    'payload' => array_merge($payment->payload ?? [], $payload, [
                        'settled_at' => Carbon::now()->toIso8601String(),
                    ]),
                ]);

                // Update booking to confirmed (BR-06)
                if ($booking && in_array($booking->status, ['pending_payment', 'expired'])) {
                    $booking->update([
                        'status' => 'confirmed',
                    ]);
                }
            } elseif ($status === 'failed') {
                $payment->update([
                    'status' => 'failed',
                    'raw_event_reference' => $rawEventReference,
                    'payload' => array_merge($payment->payload ?? [], $payload),
                ]);
            } elseif ($status === 'expired') {
                $payment->update([
                    'status' => 'expired',
                    'raw_event_reference' => $rawEventReference,
                ]);

                if ($booking && $booking->status === 'pending_payment') {
                    $booking->update(['status' => 'expired']);
                }
            }

            return $payment->fresh();
        });
    }
}
