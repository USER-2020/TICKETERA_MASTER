<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DigitalMenu extends Model
{
    use HasFactory;

    protected $fillable = [
        'organization_id',
        'event_id',
        'title',
        'description',
        'cover_image_path',
        'logo_image_path',
        'accent_color',
        'background_color',
        'show_out_of_stock',
        'published',
        'published_at',
        'settings',
    ];

    protected $casts = [
        'show_out_of_stock' => 'boolean',
        'published' => 'boolean',
        'published_at' => 'datetime',
        'settings' => 'array',
    ];

    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }
}
