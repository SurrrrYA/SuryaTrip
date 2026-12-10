<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\Departure;
use App\Models\Destination;
use App\Models\Payment;
use App\Models\TourPackage;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PaymentWebhookTest extends TestCase
{
    use RefreshDatabase;

    protected Booking $booking;
    protected Payment $payment;

    protected function setUp(): void
    {
        parent::setUp();

        $user = User::factory()->create();
        $dest = Destination::create([
            'name' => 'Bromo',
            'slug' => 'bromo',
            'location' => 'Jawa Timur',
            'status' => 'active',
        ]);
        $pkg = TourPackage::create([
            'destination_id' => $dest->id,
            'name' => 'Bromo Midnight',
            'slug' => 'bromo-midnight',
            'description' => 'Test tour',
            'base_price' => 1000000,
            'duration_days' => 1,
            'status' => 'published',
        ]);
        $dep = Departure::create([
            'tour_package_id' => $pkg->id,
            'departure_date' => Carbon::now()->addDays(5)->toDateString(),
            'booking_deadline' => Carbon::now()->addDays(3)->toDateTimeString(),
            'price_per_person' => 1000000,
            'capacity' => 10,
            'status' => 'open',
        ]);

        $this->booking = Booking::create([
            'booking_code' => 'ST-WEBHOOK-TEST',
            'user_id' => $user->id,
            'departure_id' => $dep->id,
            'participants_count' => 1,
            'unit_price_snapshot' => 1000000,
            'total_amount' => 1000000,
            'status' => 'pending_payment',
            'expires_at' => Carbon::now()->addHours(2),
        ]);

        $this->payment = Payment::create([
            'booking_id' => $this->booking->id,
            'provider' => 'suryatrip_sandbox',
            'provider_reference' => 'REF-SANDBOX-TEST-100',
            'amount' => 1000000,
            'payment_method' => 'qris',
            'status' => 'pending',
        ]);
    }

    public function test_valid_webhook_confirms_booking_and_settles_payment(): void
    {
        $response = $this->withHeader('X-SuryaTrip-Signature', 'test-webhook-secret')
            ->postJson('/api/payments/webhook/sandbox', [
                'provider_reference' => 'REF-SANDBOX-TEST-100',
                'status' => 'paid',
                'raw_event_reference' => 'EVT-WEBHOOK-101',
            ]);

        $response->assertStatus(200);

        $this->assertEquals('paid', $this->payment->fresh()->status);
        $this->assertEquals('confirmed', $this->booking->fresh()->status);
        $this->assertNotNull($this->payment->fresh()->paid_at);
    }

    public function test_duplicate_webhook_is_idempotent(): void
    {
        // First webhook
        $this->withHeader('X-SuryaTrip-Signature', 'test-webhook-secret')
            ->postJson('/api/payments/webhook/sandbox', [
                'provider_reference' => 'REF-SANDBOX-TEST-100',
                'status' => 'paid',
                'raw_event_reference' => 'EVT-WEBHOOK-101',
            ])->assertStatus(200);

        // Duplicate webhook with same reference
        $responseDuplicate = $this->withHeader('X-SuryaTrip-Signature', 'test-webhook-secret')
            ->postJson('/api/payments/webhook/sandbox', [
                'provider_reference' => 'REF-SANDBOX-TEST-100',
                'status' => 'paid',
                'raw_event_reference' => 'EVT-WEBHOOK-101',
            ]);

        $responseDuplicate->assertStatus(200);

        // Ensure single payment record still exists and status is unchanged
        $this->assertEquals(1, Payment::where('provider_reference', 'REF-SANDBOX-TEST-100')->count());
        $this->assertEquals('paid', $this->payment->fresh()->status);
        $this->assertEquals('confirmed', $this->booking->fresh()->status);
    }

    public function test_webhook_rejects_missing_or_invalid_signature(): void
    {
        $payload = [
            'provider_reference' => 'REF-SANDBOX-TEST-100',
            'status' => 'paid',
            'raw_event_reference' => 'EVT-WEBHOOK-101',
        ];

        $this->postJson('/api/payments/webhook/sandbox', $payload)->assertStatus(401);

        $this->withHeader('X-SuryaTrip-Signature', 'wrong-secret')
            ->postJson('/api/payments/webhook/sandbox', $payload)
            ->assertStatus(401);

        $this->assertEquals('pending', $this->payment->fresh()->status);
        $this->assertEquals('pending_payment', $this->booking->fresh()->status);
    }
}
