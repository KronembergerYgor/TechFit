<?php

namespace App\Http\Resources;

use App\Models\Payment;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Payment */
class PaymentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'due_date' => $this->due_date?->toDateString(),
            'amount' => (float) $this->amount,
            'discount' => (float) $this->discount,
            'paid_at' => $this->paid_at->toDateString(),
            'notes' => $this->notes,
        ];
    }
}
