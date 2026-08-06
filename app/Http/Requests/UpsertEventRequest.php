<?php

namespace App\Http\Requests;

use App\Models\Event;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class UpsertEventRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $organizationId = $this->user()->organization_id;
        $eventId = $this->route('event');

        return [
            'name' => ['required', 'string', 'max:255'],
            'slug' => [
                'nullable',
                'string',
                'max:255',
                Rule::unique(Event::class, 'slug')
                    ->where(fn ($query) => $query->where('organization_id', $organizationId))
                    ->ignore($eventId),
            ],
            'status' => ['required', Rule::in(['draft', 'published', 'archived'])],
            'visibility' => ['required', Rule::in(['public', 'private', 'hidden'])],
            'summary' => ['nullable', 'string', 'max:1500'],
            'venue_name' => ['nullable', 'string', 'max:255'],
            'location' => ['nullable', 'string', 'max:255'],
            'address' => ['nullable', 'string', 'max:255'],
            'city' => ['nullable', 'string', 'max:255'],
            'country' => ['nullable', 'string', 'max:255'],
            'latitude' => ['nullable', 'numeric', 'between:-90,90'],
            'longitude' => ['nullable', 'numeric', 'between:-180,180'],
            'currency' => ['required', 'string', 'size:3'],
            'starts_at' => ['nullable', 'date'],
            'ends_at' => ['nullable', 'date', 'after_or_equal:starts_at'],
            'sales_start_at' => ['nullable', 'date'],
            'sales_end_at' => ['nullable', 'date', 'after_or_equal:sales_start_at'],
            'cover_image' => ['nullable', 'image', 'max:4096'],
            'banner_image' => ['nullable', 'image', 'max:6144'],
            'ticket_types' => ['nullable', 'array'],
            'ticket_types.*.id' => ['nullable', 'integer'],
            'ticket_types.*.name' => ['required_with:ticket_types', 'string', 'max:255'],
            'ticket_types.*.description' => ['nullable', 'string', 'max:500'],
            'ticket_types.*.price' => ['required_with:ticket_types', 'numeric', 'min:0'],
            'ticket_types.*.quantity_total' => ['required_with:ticket_types', 'integer', 'min:0'],
            'ticket_types.*.status' => ['required_with:ticket_types', Rule::in(['active', 'inactive'])],
        ];
    }

    protected function prepareForValidation(): void
    {
        if (! $this->filled('slug') && $this->filled('name')) {
            $this->merge([
                'slug' => Str::slug($this->string('name')->toString()),
            ]);
        }

        if ($this->filled('slug')) {
            $this->merge([
                'slug' => Str::slug($this->string('slug')->toString()),
            ]);
        }

        $address = $this->composeEventAddress();
        $location = $this->composeEventLocation();
        $country = trim((string) $this->input('country', ''));

        $this->merge([
            'country' => $country !== '' ? $country : 'Colombia',
            'address' => $address,
            'location' => $location,
        ]);
    }

    protected function composeEventAddress(): ?string
    {
        $parts = Collection::make([
            $this->input('venue_name'),
            $this->input('street_address', $this->input('address')),
            $this->input('city'),
            $this->input('department'),
            $this->input('country'),
        ])
            ->map(fn ($value) => trim((string) $value))
            ->filter()
            ->unique()
            ->values();

        return $parts->isEmpty() ? null : Str::limit($parts->implode(', '), 255, '');
    }

    protected function composeEventLocation(): ?string
    {
        $parts = Collection::make([
            $this->input('city'),
            $this->input('department'),
            $this->input('country'),
        ])
            ->map(fn ($value) => trim((string) $value))
            ->filter()
            ->unique()
            ->values();

        return $parts->isEmpty() ? null : Str::limit($parts->implode(', '), 255, '');
    }
}
