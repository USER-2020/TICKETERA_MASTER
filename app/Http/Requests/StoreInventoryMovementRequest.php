<?php

namespace App\Http\Requests;

use App\Models\InventoryItem;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreInventoryMovementRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $eventId = (int) $this->route('event');

        return [
            'inventory_item_id' => [
                'required',
                'integer',
                Rule::exists(InventoryItem::class, 'id')->where(
                    fn ($query) => $query
                        ->where('organization_id', $this->user()->organization_id)
                        ->where('event_id', $eventId)
                ),
            ],
            'type' => ['required', Rule::in([
                'stock-initial',
                'purchase',
                'restock',
                'sale',
                'consumption',
                'courtesy',
                'loss',
                'damage',
                'return',
                'adjustment-positive',
                'adjustment-negative',
            ])],
            'quantity' => ['required', 'integer', 'min:1'],
            'reference' => ['nullable', 'string', 'max:255'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
