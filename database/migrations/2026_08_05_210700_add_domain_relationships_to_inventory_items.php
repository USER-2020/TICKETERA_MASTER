<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('inventory_items', function (Blueprint $table) {
            $table->foreignId('event_inventory_id')->nullable()->after('event_id')->constrained()->nullOnDelete();
            $table->foreignId('inventory_category_id')->nullable()->after('barcode')->constrained()->nullOnDelete();
            $table->foreignId('inventory_supplier_id')->nullable()->after('inventory_category_id')->constrained()->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('inventory_items', function (Blueprint $table) {
            $table->dropConstrainedForeignId('inventory_supplier_id');
            $table->dropConstrainedForeignId('inventory_category_id');
            $table->dropConstrainedForeignId('event_inventory_id');
        });
    }
};
