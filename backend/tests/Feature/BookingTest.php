<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\Departure;
use App\Models\Destination;
use App\Models\TourPackage;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BookingTest extends TestCase
{
    use RefreshDatabase;

    protected User $customer;
    protected User $otherCustomer;
    protected Departure $departure;

    protected function setUp(): void
    {
        parent::setUp();

        $this->customer = User::factory()->create(['role' => 'customer']);
        $this->otherCustomer = User::factory()->create(['role' => 'customer']);

        $destination = Destination::create([
            'name' => 'Labuan Bajo',
            'slug' => 'labuan-bajo',
            'location' => 'NTT',
            'status' => 'active',
        ]);

        $package = TourPackage::create([
            'destination_id' => $destination->id,
            'name' => 'Komodo Sailing 3D2N',
            'slug' => 'komodo-sailing-3d2n',
            'description' => 'Test tour description',
            'base_price' => 2000000,
            'duration_days' => 3,
            'status' => 'published',
        ]);

        $this->departure = Departure::create([
            'tour_package_id' => $package->id,
            'departure_date' => Carbon::now()->addDays(10)->toDateString(),
            'booking_deadline' => Carbon::now()->addDays(8)->toDateTimeString(),
            'price_per_person' => 2000000,
            'capacity' => 5,
            'status' => 'open',
        ]);
    }

    public function test_customer_can_create_booking_with_server_calculated_price(): void
    {
        $response = $this->actingAs($this->customer)->postJson('/api/bookings', [
            'departure_id' => $this->departure->id,
            'notes' => 'No seafood please',
            'participants' => [
                ['full_name' => 'Participant One', 'contact' => '08123456789'],
                ['full_name' => 'Participant Two', 'contact' => '08123456780'],
            ],
        ]);

        $response->assertStatus(201);
        $data = $response->json('data');

        // Check backend calculation: 2 participants * 2,000,000 = 4,000,000
        $this->assertEquals(4000000, (float) $data['total_amount']);
        $this->assertEquals('pending_payment', $data['status']);
        $this->assertNotEmpty($data['booking_code']);

        $this->assertDatabaseHas('bookings', [
            'booking_code' => $data['booking_code'],
            'participants_count' => 2,
            'total_amount' => 4000000,
        ]);
    }

    public function test_booking_exceeding_capacity_is_rejected(): void
    {
        // Try booking 6 participants when capacity is only 5
        $participants = [];
        for ($i = 1; $i <= 6; $i++) {
            $participants[] = ['full_name' => "Participant {$i}"];
        }

        $response = $this->actingAs($this->customer)->postJson('/api/bookings', [
            'departure_id' => $this->departure->id,
            'participants' => $participants,
        ]);

        $response->assertStatus(422)
            ->assertJsonFragment(['message' => 'Sisa kuota tidak mencukupi. Kuota tersisa hanya 5 kursi, Anda meminta 6 kursi.']);
    }

    public function test_customer_cannot_view_other_customers_booking(): void
    {
        // Create booking for customer 1
        $booking = Booking::create([
            'booking_code' => 'TN-TEST-SECRET',
            'user_id' => $this->customer->id,
            'departure_id' => $this->departure->id,
            'participants_count' => 1,
            'unit_price_snapshot' => 2000000,
            'total_amount' => 2000000,
            'status' => 'pending_payment',
            'expires_at' => Carbon::now()->addHours(2),
        ]);

        // Attempt viewing as other customer
        $response = $this->actingAs($this->otherCustomer)
            ->getJson("/api/bookings/{$booking->booking_code}");

        $response->assertStatus(403);
    }
}
