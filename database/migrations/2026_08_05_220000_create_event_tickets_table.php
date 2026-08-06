<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('event_tickets', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained()->cascadeOnDelete();
            $table->foreignId('event_id')->constrained()->cascadeOnDelete();
            $table->foreignId('event_order_id')->constrained()->cascadeOnDelete();
            $table->foreignId('event_order_item_id')->constrained()->cascadeOnDelete();
            $table->foreignId('event_ticket_type_id')->constrained()->cascadeOnDelete();
            $table->string('ticket_code')->unique();
            $table->string('manual_validation_code')->unique();
            $table->string('qr_token')->unique();
            $table->text('qr_payload')->nullable();
            $table->string('qr_path')->nullable();
            $table->string('status', 30)->default('issued');
            $table->string('buyer_name');
            $table->string('buyer_email');
            $table->string('buyer_phone', 40)->nullable();
            $table->string('ticket_name_snapshot');
            $table->decimal('unit_price', 12, 2)->default(0);
            $table->string('currency', 10)->default('COP');
            $table->timestamp('sent_at')->nullable();
            $table->timestamp('checked_in_at')->nullable();
            $table->foreignId('checked_in_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('last_validation_at')->nullable();
            $table->string('last_validation_status', 30)->nullable();
            $table->json('meta')->nullable();
            $table->timestamps();

            $table->index(['organization_id', 'event_id', 'status']);
            $table->index(['event_id', 'manual_validation_code']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('event_tickets');
    }
};
