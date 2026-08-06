<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class Organization extends Model
{
    use HasFactory;

    protected const ENABLED_MODULES_SETTING = 'enabled_modules';

    protected $fillable = [
        'name',
        'slug',
        'legal_name',
        'type',
        'status',
        'settings',
    ];

    protected $casts = [
        'settings' => 'array',
    ];

    protected static function booted(): void
    {
        static::creating(function (Organization $organization) {
            if (! $organization->slug) {
                $organization->slug = static::generateUniqueSlug($organization->name);
            }
        });
    }

    public static function generateUniqueSlug(string $name): string
    {
        $baseSlug = Str::slug($name);
        $slug = $baseSlug;
        $counter = 2;

        while (static::query()->where('slug', $slug)->exists()) {
            $slug = "{$baseSlug}-{$counter}";
            $counter++;
        }

        return $slug;
    }

    public function users(): HasMany
    {
        return $this->hasMany(User::class);
    }

    public function paymentGateways(): HasMany
    {
        return $this->hasMany(OrganizationPaymentGateway::class);
    }

    public function events(): HasMany
    {
        return $this->hasMany(Event::class);
    }

    public function eventOrders(): HasMany
    {
        return $this->hasMany(EventOrder::class);
    }

    public function inventoryItems(): HasMany
    {
        return $this->hasMany(InventoryItem::class);
    }

    public function inventoryMovements(): HasMany
    {
        return $this->hasMany(InventoryMovement::class);
    }

    public function enabledModules(): array
    {
        return collect($this->settings[self::ENABLED_MODULES_SETTING] ?? [])
            ->filter(fn (mixed $module) => is_string($module) && $module !== '')
            ->unique()
            ->values()
            ->all();
    }

    public function hasModule(string $module): bool
    {
        return in_array($module, $this->enabledModules(), true);
    }

    public function updateEnabledModules(array $modules): void
    {
        $settings = $this->settings ?? [];
        $settings[self::ENABLED_MODULES_SETTING] = collect($modules)
            ->filter(fn (mixed $module) => is_string($module) && $module !== '')
            ->unique()
            ->values()
            ->all();

        $this->update([
            'settings' => $settings,
        ]);
    }
}
