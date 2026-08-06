<?php

namespace App\Http\Requests;

use App\Models\InventoryItem;
use App\Models\InventoryCategory;
use App\Models\InventorySupplier;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreInventoryItemRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $eventId = (int) $this->route('event');

        return [
            'name' => ['required', 'string', 'max:255'],
            'barcode' => ['nullable', 'string', 'max:255'],
            'inventory_category_id' => [
                'nullable',
                'integer',
                Rule::exists(InventoryCategory::class, 'id')->where(
                    fn ($query) => $query
                        ->where('organization_id', $this->user()->organization_id)
                        ->where('event_id', $eventId)
                ),
            ],
            'inventory_supplier_id' => [
                'nullable',
                'integer',
                Rule::exists(InventorySupplier::class, 'id')->where(
                    fn ($query) => $query
                        ->where('organization_id', $this->user()->organization_id)
                        ->where('event_id', $eventId)
                ),
            ],
            'category' => ['nullable', 'string', 'max:255'],
            'supplier' => ['nullable', 'string', 'max:255'],
            'unit' => ['required', 'string', 'max:50'],
            'cost_price' => ['nullable', 'numeric', 'min:0'],
            'sale_price' => ['nullable', 'numeric', 'min:0'],
            'minimum_stock' => ['required', 'integer', 'min:0'],
            'maximum_stock' => ['nullable', 'integer', 'min:0'],
            'current_stock' => ['required', 'integer', 'min:0'],
            'status' => ['required', Rule::in(['active', 'inactive'])],
            'is_visible_in_menu' => ['nullable', 'boolean'],
            'is_featured' => ['nullable', 'boolean'],
            'notes' => ['nullable', 'string', 'max:1500'],
        ];
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'is_visible_in_menu' => $this->boolean('is_visible_in_menu'),
            'is_featured' => $this->boolean('is_featured'),
        ]);
    }
}
