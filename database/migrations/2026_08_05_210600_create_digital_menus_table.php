<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('digital_menus', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained()->cascadeOnDelete();
            $table->foreignId('event_id')->constrained()->cascadeOnDelete();
            $table->string('title')->nullable();
            $table->text('description')->nullable();
            $table->string('cover_image_path')->nullable();
            $table->string('logo_image_path')->nullable();
            $table->string('accent_color', 20)->default('#f59e0b');
            $table->string('background_color', 20)->default('#06070a');
            $table->boolean('show_out_of_stock')->default(false);
            $table->boolean('published')->default(false);
            $table->timestamp('published_at')->nullable();
            $table->json('settings')->nullable();
            $table->timestamps();

            $table->unique(['organization_id', 'event_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('digital_menus');
    }
};
