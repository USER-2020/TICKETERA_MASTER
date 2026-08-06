<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;

class GeocodingController extends Controller
{
    public function search(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'q' => ['nullable', 'string', 'max:255'],
            'street' => ['nullable', 'string', 'max:255'],
            'city' => ['nullable', 'string', 'max:255'],
            'country' => ['nullable', 'string', 'max:255'],
            'venue_name' => ['nullable', 'string', 'max:255'],
        ]);

        $payload = [
            'q' => trim((string) ($validated['q'] ?? '')),
            'street' => trim((string) ($validated['street'] ?? '')),
            'city' => trim((string) ($validated['city'] ?? '')),
            'country' => trim((string) ($validated['country'] ?? '')),
            'venue_name' => trim((string) ($validated['venue_name'] ?? '')),
        ];

        abort_if(
            collect($payload)->every(fn (string $value) => $value === ''),
            422,
            'Debes enviar al menos un dato de ubicación.'
        );

        $results = Cache::remember(
            'nominatim:search:'.md5(json_encode($payload)),
            now()->addDay(),
            fn () => $this->performSearchRequest($payload)
        );

        return response()->json($results);
    }

    protected function performSearchRequest(array $payload): array
    {
        $countryCode = $this->resolveCountryCode($payload['country']);

        $structuredResults = $this->performHttpSearch(array_filter([
            'street' => $payload['street'],
            'city' => $payload['city'],
            'country' => $payload['country'],
            'format' => 'jsonv2',
            'addressdetails' => 1,
            'limit' => 5,
            'accept-language' => 'es',
            'countrycodes' => $countryCode,
            'layer' => 'address',
        ]));

        $freeFormQuery = $payload['q'] !== ''
            ? $payload['q']
            : collect([
                $payload['venue_name'],
                $payload['street'],
                $payload['city'],
                $payload['country'],
            ])->filter()->join(', ');

        $fallbackResults = [];

        if ($this->shouldFallbackToFreeForm($structuredResults) && $freeFormQuery !== '') {
            $fallbackResults = $this->performHttpSearch(array_filter([
                'q' => $freeFormQuery,
                'format' => 'jsonv2',
                'addressdetails' => 1,
                'limit' => 5,
                'accept-language' => 'es',
                'countrycodes' => $countryCode,
                'layer' => 'address',
            ]));
        }

        return collect([...$structuredResults, ...$fallbackResults])
            ->map(fn (array $place) => $this->mapPlace($place))
            ->filter(fn (array $place) => $place['lat'] && $place['lon'])
            ->unique(fn (array $place) => implode('|', [
                $place['lat'],
                $place['lon'],
                mb_strtolower((string) $place['display_name']),
            ]))
            ->sortByDesc(fn (array $place) => $this->scorePlaceMatch($place, $payload))
            ->take(5)
            ->values()
            ->all();
    }

    protected function performHttpSearch(array $params): array
    {
        if (! isset($params['q']) && ! isset($params['street']) && ! isset($params['city']) && ! isset($params['country'])) {
            return [];
        }

        $response = Http::timeout(8)
            ->acceptJson()
            ->withHeaders([
                'User-Agent' => sprintf(
                    '%s/1.0 (%s)',
                    config('app.name', 'TIKETERA'),
                    config('mail.from.address', 'no-reply@ticketera.test')
                ),
                'Accept-Language' => 'es',
            ])
            ->get('https://nominatim.openstreetmap.org/search', $params);

        $response->throw();

        return $response->json();
    }

    protected function shouldFallbackToFreeForm(array $results): bool
    {
        if ($results === []) {
            return true;
        }

        $topResult = $results[0] ?? [];
        $address = $topResult['address'] ?? [];

        return empty($address['house_number']) && empty($address['road']);
    }

    protected function mapPlace(array $place): array
    {
        return [
            'place_id' => $place['place_id'] ?? null,
            'display_name' => $place['display_name'] ?? null,
            'lat' => $place['lat'] ?? null,
            'lon' => $place['lon'] ?? null,
            'type' => $place['type'] ?? null,
            'class' => $place['class'] ?? null,
            'address' => $place['address'] ?? [],
        ];
    }

    protected function scorePlaceMatch(array $place, array $payload): int
    {
        $address = $place['address'] ?? [];
        $display = mb_strtolower((string) ($place['display_name'] ?? ''));
        $score = 0;

        if (! empty($address['house_number'])) {
            $score += 40;
        }

        if (! empty($address['road'])) {
            $score += 25;
        }

        if (! empty($address['city']) || ! empty($address['town']) || ! empty($address['village'])) {
            $score += 20;
        }

        if (in_array($place['type'] ?? null, ['house', 'building', 'residential', 'apartments'], true)) {
            $score += 20;
        }

        foreach (['street', 'city', 'country', 'venue_name'] as $field) {
            $value = mb_strtolower($payload[$field] ?? '');

            if ($value !== '' && str_contains($display, $value)) {
                $score += 10;
            }
        }

        return $score;
    }

    protected function resolveCountryCode(string $country): ?string
    {
        $normalizedCountry = mb_strtolower(trim($country));

        return match ($normalizedCountry) {
            'colombia', 'colombie', 'co' => 'co',
            default => null,
        };
    }
}
