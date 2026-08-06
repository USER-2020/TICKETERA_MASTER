<?php

use App\Models\Event;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('inventory_items', function (Blueprint $table) {
            $table->foreignId('event_id')->nullable()->after('organization_id')->constrained()->nullOnDelete();
            $table->string('code')->nullable()->after('name');
            $table->string('barcode')->nullable()->after('sku');
            $table->string('supplier')->nullable()->after('category');
            $table->decimal('cost_price', 12, 2)->nullable()->after('unit');
            $table->decimal('sale_price', 12, 2)->nullable()->after('cost_price');
            $table->unsignedInteger('maximum_stock')->nullable()->after('minimum_stock');
            $table->boolean('is_visible_in_menu')->default(false)->after('status');
            $table->boolean('is_featured')->default(false)->after('is_visible_in_menu');
            $table->index(['organization_id', 'event_id', 'status'], 'inventory_items_org_event_status_index');
        });

        Schema::table('inventory_movements', function (Blueprint $table) {
            $table->foreignId('event_id')->nullable()->after('organization_id')->constrained()->nullOnDelete();
            $table->index(['organization_id', 'event_id', 'type'], 'inventory_movements_org_event_type_index');
        });

        $this->backfillEventContext();
    }

    public function down(): void
    {
        Schema::table('inventory_movements', function (Blueprint $table) {
            $table->dropIndex('inventory_movements_org_event_type_index');
            $table->dropConstrainedForeignId('event_id');
        });

        Schema::table('inventory_items', function (Blueprint $table) {
            $table->dropIndex('inventory_items_org_event_status_index');
            $table->dropConstrainedForeignId('event_id');
            $table->dropColumn([
                'code',
                'barcode',
                'supplier',
                'cost_price',
                'sale_price',
                'maximum_stock',
                'is_visible_in_menu',
                'is_featured',
            ]);
        });
    }

    protected function backfillEventContext(): void
    {
        $firstEventsByOrganization = Event::query()
            ->select('id', 'organization_id')
            ->orderBy('organization_id')
            ->orderBy('id')
            ->get()
            ->groupBy('organization_id')
            ->map(fn ($events) => $events->first()->id);

        foreach ($firstEventsByOrganization as $organizationId => $eventId) {
            DB::table('inventory_items')
                ->where('organization_id', $organizationId)
                ->whereNull('event_id')
                ->update(['event_id' => $eventId]);

            DB::table('inventory_movements')
                ->where('organization_id', $organizationId)
                ->whereNull('event_id')
                ->update(['event_id' => $eventId]);
        }
    }
};
