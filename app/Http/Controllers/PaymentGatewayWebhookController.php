<?php

namespace App\Http\Controllers;

use App\Models\Organization;
use App\Support\PaymentGatewayCatalog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class PaymentGatewayWebhookController extends Controller
{
    public function handle(Request $request, Organization $organization, string $gateway): JsonResponse
    {
        abort_unless(PaymentGatewayCatalog::has($gateway), 404);

        $gatewayRecord = $organization->paymentGateways()
            ->where('gateway', $gateway)
            ->first();

        abort_unless($gatewayRecord, 404);

        Log::info('payment-gateway-webhook-received', [
            'organization_id' => $organization->id,
            'organization_slug' => $organization->slug,
            'gateway' => $gateway,
            'environment' => $gatewayRecord->environment,
            'headers' => $request->headers->all(),
            'payload' => $request->all(),
        ]);

        return response()->json([
            'ok' => true,
            'organization' => $organization->slug,
            'gateway' => $gateway,
            'environment' => $gatewayRecord->environment,
            'message' => 'Webhook recibido correctamente.',
        ]);
    }
}
