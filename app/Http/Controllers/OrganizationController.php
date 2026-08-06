<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateOrganizationRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OrganizationController extends Controller
{
    public function edit(Request $request): Response
    {
        $organization = $request->user()->organization()->withCount(['users', 'events', 'paymentGateways'])->firstOrFail();

        return Inertia::render('Organization/Edit', [
            'organization' => [
                'name' => $organization->name,
                'slug' => $organization->slug,
                'legal_name' => $organization->legal_name,
                'type' => $organization->type,
                'status' => $organization->status,
                'support_email' => $organization->settings['support_email'] ?? null,
                'currency' => $organization->settings['currency'] ?? 'COP',
                'timezone' => $organization->settings['timezone'] ?? 'America/Bogota',
                'users_count' => $organization->users_count,
                'events_count' => $organization->events_count,
                'gateways_count' => $organization->payment_gateways_count,
            ],
            'status' => session('status'),
        ]);
    }

    public function update(UpdateOrganizationRequest $request): RedirectResponse
    {
        $organization = $request->user()->organization()->firstOrFail();

        $organization->update([
            'name' => $request->validated('name'),
            'legal_name' => $request->validated('legal_name'),
            'type' => $request->validated('type'),
            'status' => $request->validated('status'),
            'settings' => [
                ...($organization->settings ?? []),
                'support_email' => $request->validated('support_email'),
                'currency' => strtoupper($request->validated('currency')),
                'timezone' => $request->validated('timezone'),
            ],
        ]);

        return redirect()->route('organization.edit')->with('status', 'organization-updated');
    }
}
