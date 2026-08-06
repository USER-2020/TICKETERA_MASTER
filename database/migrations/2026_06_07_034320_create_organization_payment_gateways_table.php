<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('organization_payment_gateways', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained()->cascadeOnDelete();
            $table->string('gateway');
            $table->string('display_name')->nullable();
            $table->boolean('is_enabled')->default(false);
            $table->string('environment')->default('sandbox');
            $table->text('credentials')->nullable();
            $table->json('settings')->nullable();
            $table->timestamps();

            $table->unique(['organization_id', 'gateway']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('organization_payment_gateways');
    }
};
