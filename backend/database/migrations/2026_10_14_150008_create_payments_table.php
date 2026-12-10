<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('booking_id')->constrained('bookings')->cascadeOnDelete();
            $table->string('provider')->default('suryatrip_sandbox');
            $table->string('provider_reference')->unique()->index();
            $table->decimal('amount', 14, 2);
            $table->string('payment_method')->default('qris');
            $table->enum('status', ['pending', 'paid', 'failed', 'expired'])->default('pending')->index();
            $table->dateTime('paid_at')->nullable();
            $table->string('raw_event_reference')->nullable();
            $table->json('payload')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payments');
    }
};
