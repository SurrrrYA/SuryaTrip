<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TourPackage extends Model
{
    use HasFactory;

    protected $fillable = [
        'destination_id',
        'name',
        'slug',
        'description',
        'highlights',
        'inclusions',
        'exclusions',
        'meeting_point',
        'base_price',
        'duration_days',
        'featured',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'highlights' => 'array',
            'inclusions' => 'array',
            'exclusions' => 'array',
            'featured' => 'boolean',
            'base_price' => 'decimal:2',
            'duration_days' => 'integer',
        ];
    }

    public function destination()
    {
        return $this->belongsTo(Destination::class);
    }

    public function images()
    {
        return $this->hasMany(PackageImage::class)->orderBy('sort_order');
    }

    public function primaryImage()
    {
        return $this->hasOne(PackageImage::class)->where('is_primary', true);
    }

    public function itineraries()
    {
        return $this->hasMany(ItineraryItem::class)->orderBy('day_number')->orderBy('sort_order');
    }

    public function departures()
    {
        return $this->hasMany(Departure::class)->orderBy('departure_date');
    }

    public function activeDepartures()
    {
        return $this->hasMany(Departure::class)
            ->where('status', 'open')
            ->where('booking_deadline', '>=', now())
            ->orderBy('departure_date');
    }

    public function reviews()
    {
        return $this->hasMany(Review::class)->latest();
    }

    public function scopePublished(Builder $query): Builder
    {
        return $query->where('status', 'published');
    }

    public function scopeFeatured(Builder $query): Builder
    {
        return $query->where('featured', true);
    }
}
