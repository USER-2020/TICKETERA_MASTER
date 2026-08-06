<!DOCTYPE html>
<html lang="es">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Tickets emitidos</title>
    </head>
    <body style="margin:0;background:#05070c;color:#f5f5f4;font-family:Arial,Helvetica,sans-serif;">
        <div style="margin:0 auto;max-width:760px;padding:28px 16px 40px;">
            <div style="overflow:hidden;border:1px solid rgba(255,255,255,0.08);border-radius:30px;background:#0c1118;">
                <div style="background:linear-gradient(90deg,#4f46e5 0%,#7c3aed 48%,#2563eb 100%);padding:14px 24px;text-align:center;font-size:11px;letter-spacing:0.35em;text-transform:uppercase;color:#f8fafc;">
                    TIKETERA / RESERVA CONFIRMADA
                </div>

                <div style="padding:30px 30px 10px;">
                    <div style="font-size:12px;letter-spacing:0.32em;text-transform:uppercase;color:#fcd34d;">{{ $order->event->organization->name }}</div>
                    <h1 style="margin:14px 0 10px;font-size:38px;line-height:1.15;color:#ffffff;">{{ $order->event->name }}</h1>
                    <p style="margin:0;font-size:16px;line-height:1.8;color:#d6d3d1;">
                        {{ $metaDescription }}
                    </p>
                </div>

                @if ($eventImagePath)
                    <div style="padding:20px 30px 0;">
                        <img
                            src="{{ $eventImageUrl ?: $message->embed($eventImagePath) }}"
                            alt="Imagen del evento {{ $order->event->name }}"
                            style="display:block;width:100%;border:1px solid rgba(251,191,36,0.4);border-radius:22px;object-fit:cover;"
                        >
                    </div>
                @endif

                <div style="padding:20px 30px 0;">
                    <div style="padding:22px;border:1px solid rgba(255,255,255,0.08);border-radius:24px;background:#11161f;text-align:center;">
                        <div style="font-size:12px;letter-spacing:0.28em;text-transform:uppercase;color:#fcd34d;">Detalle del evento</div>
                        <p style="margin:14px 0 0;font-size:14px;line-height:1.9;color:#d6d3d1;">
                            Si quieres revisar nuevamente la landing publica, compartir el evento o validar toda la informacion comercial, puedes abrir el detalle oficial aqui.
                        </p>
                        <a
                            href="{{ $canonicalUrl }}"
                            style="display:inline-block;margin-top:18px;border-radius:999px;background:#fcd34d;padding:14px 24px;font-size:14px;font-weight:700;color:#111827;text-decoration:none;"
                        >
                            Ver detalle del evento
                        </a>
                    </div>
                </div>

                <div style="padding:24px 30px 10px;">
                    <p style="margin:0 0 18px;font-size:18px;line-height:1.7;color:#ffffff;">
                        Hola <strong>{{ $order->buyer_name }}</strong>,
                    </p>
                    <p style="margin:0;font-size:15px;line-height:1.9;color:#d6d3d1;">
                        Tu compra quedo registrada con la orden
                        <strong style="color:#ffffff;">{{ $order->order_number }}</strong>.
                        Presenta estos codigos el dia del evento. Cada boleta tiene su propio QR y su codigo manual de respaldo.
                    </p>
                </div>

                <div style="padding:0 30px 6px;">
                    <div style="padding:16px 18px;border:1px solid rgba(255,255,255,0.08);border-radius:20px;background:{{ $usesPublicHttpsAssets ? 'rgba(16,185,129,0.10)' : 'rgba(59,130,246,0.10)' }};">
                        <div style="font-size:12px;letter-spacing:0.28em;text-transform:uppercase;color:{{ $usesPublicHttpsAssets ? '#6ee7b7' : '#93c5fd' }};">
                            {{ $usesPublicHttpsAssets ? 'Modo QR remoto activo' : 'Modo local inline activo' }}
                        </div>
                        <p style="margin:10px 0 0;font-size:13px;line-height:1.8;color:#d6d3d1;">
                            @if ($usesPublicHttpsAssets)
                                El correo usara URLs publicas HTTPS desde <strong style="color:#ffffff;">/storage/</strong> para mostrar cada QR como imagen remota visible en clientes compatibles.
                            @else
                                Estas en entorno local o sin APP_URL publica HTTPS. El correo conserva el codigo manual, adjunta los archivos QR y usa render inline como fallback si el cliente de correo lo soporta.
                            @endif
                        </p>
                    </div>
                </div>

                <div style="padding:6px 30px 0;">
                    <div style="padding:22px;border:1px solid rgba(255,255,255,0.08);border-radius:24px;background:#11161f;">
                        <div style="font-size:12px;letter-spacing:0.28em;text-transform:uppercase;color:#fcd34d;">Informacion del evento</div>
                        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:16px;border-collapse:collapse;">
                            <tr>
                                <td style="padding:8px 0;font-size:15px;color:#a3e635;"><strong>Evento:</strong></td>
                                <td style="padding:8px 0;font-size:15px;color:#ffffff;">{{ $order->event->name }}</td>
                            </tr>
                            <tr>
                                <td style="padding:8px 0;font-size:15px;color:#a3e635;"><strong>Fecha:</strong></td>
                                <td style="padding:8px 0;font-size:15px;color:#ffffff;">{{ $startsAtLabel }}</td>
                            </tr>
                            <tr>
                                <td style="padding:8px 0;font-size:15px;color:#a3e635;"><strong>Ubicacion:</strong></td>
                                <td style="padding:8px 0;font-size:15px;color:#ffffff;">{{ $locationLabel !== '' ? $locationLabel : 'Por confirmar' }}</td>
                            </tr>
                            @if ($fullAddress !== '')
                                <tr>
                                    <td style="padding:8px 0;font-size:15px;color:#a3e635;"><strong>Direccion:</strong></td>
                                    <td style="padding:8px 0;font-size:15px;color:#ffffff;">{{ $fullAddress }}</td>
                                </tr>
                            @endif
                        </table>
                    </div>
                </div>

                <div style="padding:24px 30px 8px;">
                    @foreach ($mailTickets as $index => $ticket)
                        <div style="margin-bottom:18px;border:1px solid rgba(255,255,255,0.08);border-radius:24px;background:#11161f;padding:22px;">
                            <div style="font-size:12px;color:#f8fafc;">Boleta {{ $index + 1 }}</div>
                            <div style="margin-top:12px;font-size:20px;font-weight:700;color:#ffffff;">{{ $ticket['ticket_name'] }}</div>

                            <div style="margin-top:18px;border-radius:20px;background:#0b1018;padding:24px 18px;text-align:center;">
                                <div style="font-size:56px;font-weight:900;letter-spacing:0.14em;line-height:1;color:#a3e635;">
                                    {{ $ticket['ticket_code'] }}
                                </div>

                                <div style="margin-top:18px;">
                                    @if ($ticket['qr_png_url'] || $ticket['qr_png'])
                                        <img
                                            src="{{ $ticket['qr_png_url'] ?: $message->embedData($ticket['qr_png'], $ticket['ticket_code'].'.png', 'image/png') }}"
                                            alt="QR {{ $ticket['ticket_code'] }}"
                                            style="display:inline-block;width:140px;max-width:100%;border-radius:12px;background:#ffffff;padding:8px;"
                                        >
                                    @else
                                        <div style="display:inline-block;border-radius:12px;background:#ffffff;padding:10px 12px;font-size:12px;font-weight:700;color:#111827;">
                                            QR {{ $ticket['ticket_code'] }}
                                        </div>
                                    @endif
                                </div>

                                <div style="margin-top:14px;font-size:14px;line-height:1.8;color:#d6d3d1;">
                                    Codigo manual:
                                    <strong style="color:#ffffff;letter-spacing:0.08em;">{{ $ticket['manual_validation_code'] }}</strong>
                                </div>
                            </div>

                            <div style="margin-top:16px;font-size:14px;line-height:1.9;color:#d6d3d1;">
                                Validar:
                                <a href="{{ $ticket['qr_payload'] }}" style="color:#60a5fa;word-break:break-all;">{{ $ticket['qr_payload'] }}</a>
                            </div>

                            <div style="margin-top:14px;font-size:13px;line-height:1.8;color:#a3a3a3;">
                                Reserva: <strong style="color:#ffffff;">{{ $ticket['ticket_code'] }}</strong><br>
                                Tipo: <strong style="color:#ffffff;">{{ $ticket['ticket_name'] }}</strong><br>
                                Precio: <strong style="color:#ffffff;">{{ $ticket['unit_price_label'] }}</strong><br>
                                Ruta QR:
                                <span style="color:#93c5fd;word-break:break-all;">{{ $ticket['qr_png_url'] ?? 'Local inline / adjunto generado' }}</span>
                            </div>
                        </div>
                    @endforeach
                </div>
            </div>
        </div>
    </body>
</html>
