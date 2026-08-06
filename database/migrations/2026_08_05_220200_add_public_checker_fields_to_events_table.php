<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('events', function (Blueprint $table) {
            $table->string('checker_access_token', 80)->nullable()->unique()->after('metadata');
            $table->boolean('checker_access_enabled')->default(true)->after('checker_access_token');
        });

        DB::table('events')
            ->whereNull('checker_access_token')
            ->orderBy('id')
            ->get(['id'])
            ->each(function (object $event): void {
                DB::table('events')
                    ->where('id', $event->id)
                    ->update([
                        'checker_access_token' => (string) Str::uuid(),
                    ]);
            });
    }

    public function down(): void
    {
        Schema::table('events', function (Blueprint $table) {
            $table->dropUnique(['checker_access_token']);
            $table->dropColumn(['checker_access_token', 'checker_access_enabled']);
        });
    }
};
