<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Models\Customer;
use App\Services\JwtService;
use Illuminate\Http\Request;

class ClientPortalController extends Controller
{
    public function login(Request $request, JwtService $jwt)
    {
        $data = $request->validate([
            'account_number' => ['required', 'string'],
            'secret' => ['required', 'string'],
        ]);

        $account = Account::with('customer')
            ->where('account_number', $data['account_number'])
            ->first();

        $customer = $account?->customer;
        $secret = strtolower(trim($data['secret']));
        $matches = $customer && in_array($secret, [
            strtolower((string) $customer->identity_number),
            strtolower((string) $customer->email),
        ], true);

        if (! $account || ! $matches) {
            return response()->json(['message' => 'Compte client ou secret invalide.'], 422);
        }

        return response()->json([
            'token' => $jwt->issueClient($customer->id),
            'user' => [
                'id' => $customer->id,
                'name' => trim($customer->first_name.' '.$customer->last_name),
                'email' => $customer->email,
                'role' => 'client',
                'account_number' => $account->account_number,
            ],
        ]);
    }

    public function me(Request $request)
    {
        /** @var Customer $customer */
        $customer = $request->attributes->get('client_customer');

        return [
            'customer' => $customer,
            'accounts' => $customer->accounts()->with(['transactions' => fn ($query) => $query->latest()->limit(12)])->get(),
            'loans' => $customer->loans()->latest()->get(),
            'transactions' => $customer->accounts()
                ->with('transactions')
                ->get()
                ->flatMap->transactions
                ->sortByDesc('processed_at')
                ->values()
                ->take(30)
                ->values(),
        ];
    }
}
