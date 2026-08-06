<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('event_ticket_validations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organization_id')->constrained()->cascadeOnDelete();
            $table->foreignId('event_id')->constrained()->cascadeOnDelete();
            $table->foreignId('event_ticket_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('validated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('method', 30)->default('scanner');
            $table->string('result', 30);
            $table->text('raw_value')->nullable();
            $table->text('notes')->nullable();
            $table->timestamp('validated_at')->useCurrent();
            $table->timestamps();

            $table->index(['event_id', 'result']);
            $table->index(['event_ticket_id', 'validated_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('event_ticket_validations');
    }
};
