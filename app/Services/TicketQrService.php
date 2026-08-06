<?php

namespace App\Services;

use App\Models\EventTicket;
use chillerlan\QRCode\QRCode;
use chillerlan\QRCode\QROptions;
use Illuminate\Support\Facades\Storage;

class TicketQrService
{
    public function generate(EventTicket $ticket, string $payload): array
    {
        $options = $this->baseOptions(QRCode::OUTPUT_MARKUP_SVG);

        $svg = (new QRCode($options))->render($payload);
        $svgPath = sprintf(
            'tickets/%d/events/%d/orders/%d/%s.svg',
            $ticket->organization_id,
            $ticket->event_id,
            $ticket->event_order_id,
            $ticket->ticket_code
        );
        $pngPath = sprintf(
            'tickets/%d/events/%d/orders/%d/%s.png',
            $ticket->organization_id,
            $ticket->event_id,
            $ticket->event_order_id,
            $ticket->ticket_code
        );

        Storage::disk('public')->put($svgPath, $svg);
        Storage::disk('public')->put($pngPath, $this->generatePngBinary($payload));

        return [
            'svg_path' => $svgPath,
            'png_path' => $pngPath,
        ];
    }

    public function generatePngBinary(string $payload): string
    {
        $options = $this->baseOptions(QRCode::OUTPUT_IMAGE_PNG);

        return (new QRCode($options))->render($payload);
    }

    protected function baseOptions(string|int $outputType): QROptions
    {
        return new QROptions([
            'outputType' => $outputType,
            'eccLevel' => QRCode::ECC_Q,
            'scale' => 8,
            'imageBase64' => false,
        ]);
    }
}
