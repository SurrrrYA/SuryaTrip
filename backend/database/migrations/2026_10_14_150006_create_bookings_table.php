<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('bookings', function (Blueprint $table) {
            $table->id();
            $table->string('booking_code')->unique()->index();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('departure_id')->constrained('departures')->cascadeOnDelete();
            $table->unsignedInteger('participants_count');
            $table->decimal('unit_price_snapshot', 14, 2);
            $table->decimal('total_amount', 14, 2);
            $table->enum('status', [
                'pending_payment',
                'confirmed',
                'cancelled',
                'expired',
                'completed'
            ])->default('pending_payment')->index();
            $table->dateTime('expires_at')->index();
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('bookings');
    }
};
