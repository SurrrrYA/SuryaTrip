<?php

namespace Tests\Feature;

use App\Models\Destination;
use App\Models\TourPackage;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CatalogTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_can_browse_active_destinations(): void
    {
        Destination::create([
            'name' => 'Wakatobi',
            'slug' => 'wakatobi',
            'location' => 'Sulawesi Tenggara',
            'status' => 'active',
        ]);

        $response = $this->getJson('/api/destinations');

        $response->assertStatus(200)
            ->assertJsonFragment(['name' => 'Wakatobi']);
    }

    public function test_draft_packages_are_hidden_from_public_catalog(): void
    {
        $destination = Destination::create([
            'name' => 'Derawan',
            'slug' => 'derawan',
            'location' => 'Kalimantan Timur',
            'status' => 'active',
        ]);

        TourPackage::create([
            'destination_id' => $destination->id,
            'name' => 'Hidden Derawan Draft Tour',
            'slug' => 'hidden-derawan-draft-tour',
            'description' => 'Draft package not for public',
            'base_price' => 3000000,
            'duration_days' => 3,
            'status' => 'draft',
        ]);

        TourPackage::create([
            'destination_id' => $destination->id,
            'name' => 'Published Derawan Tour',
            'slug' => 'published-derawan-tour',
            'description' => 'Published tour package',
            'base_price' => 3500000,
            'duration_days' => 4,
            'status' => 'published',
        ]);

        $response = $this->getJson('/api/tour-packages');

        $response->assertStatus(200)
            ->assertJsonFragment(['name' => 'Published Derawan Tour'])
            ->assertJsonMissing(['name' => 'Hidden Derawan Draft Tour']);
    }
}
