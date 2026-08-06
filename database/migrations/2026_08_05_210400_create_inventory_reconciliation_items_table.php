<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('inventory_reconciliation_items')) {
            Schema::create('inventory_reconciliation_items', function (Blueprint $table) {
                $table->id();
                $table->unsignedBigInteger('inventory_reconciliation_id');
                $table->unsignedBigInteger('organization_id');
                $table->unsignedBigInteger('event_id');
                $table->unsignedBigInteger('inventory_item_id');
                $table->integer('theoretical_stock')->default(0);
                $table->integer('physical_stock')->default(0);
                $table->integer('difference')->default(0);
                $table->string('status', 30)->default('pending');
                $table->text('notes')->nullable();
                $table->timestamps();

                $table->unique(['inventory_reconciliation_id', 'inventory_item_id'], 'reconciliation_item_unique');
            });
        }

        Schema::table('inventory_reconciliation_items', function (Blueprint $table) {
            $table->foreign('inventory_reconciliation_id', 'iri_reconciliation_fk')
                ->references('id')
                ->on('inventory_reconciliations')
                ->cascadeOnDelete();
            $table->foreign('organization_id', 'iri_organization_fk')
                ->references('id')
                ->on('organizations')
                ->cascadeOnDelete();
            $table->foreign('event_id', 'iri_event_fk')
                ->references('id')
                ->on('events')
                ->cascadeOnDelete();
            $table->foreign('inventory_item_id', 'iri_item_fk')
                ->references('id')
                ->on('inventory_items')
                ->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('inventory_reconciliation_items');
    }
};
