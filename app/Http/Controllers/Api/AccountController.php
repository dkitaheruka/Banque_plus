<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Services\AuditService;
use Illuminate\Http\Request;

class AccountController extends Controller
{
    public function index(Request $request)
    {
        return Account::with('customer:id,first_name,last_name,email')
            ->when($request->type, fn ($q, $type) => $q->where('type', $type))
            ->latest()
            ->paginate(20);
    }

    public function store(Request $request, AuditService $audit)
    {
        $data = $request->validate([
            'customer_id' => ['required', 'exists:customers,id'],
            'type' => ['required', 'in:checking,savings,business'],
            'currency' => ['required', 'string', 'size:3'],
            'balance' => ['nullable', 'numeric', 'min:0'],
            'status' => ['nullable', 'in:active,frozen,closed'],
            'interest_rate' => ['nullable', 'numeric', 'min:0'],
        ]);

        $data['account_number'] = 'BQ'.now()->format('ymd').random_int(100000, 999999);
        $data['opened_at'] = now();
        $account = Account::create($data);
        $audit->record('account.created', $account, [], $account->toArray());

        return response()->json($account->load('customer'), 201);
    }

    public function show(Account $account)
    {
        return $account->load(['customer', 'transactions' => fn ($q) => $q->latest()->limit(20)]);
    }

    public function update(Request $request, Account $account, AuditService $audit)
    {
        $old = $account->toArray();
        $account->update($request->validate([
            'type' => ['sometimes', 'in:checking,savings,business'],
            'currency' => ['sometimes', 'string', 'size:3'],
            'status' => ['sometimes', 'in:active,frozen,closed'],
            'interest_rate' => ['nullable', 'numeric', 'min:0'],
        ]));
        $audit->record('account.updated', $account, $old, $account->fresh()->toArray());

        return $account->load('customer');
    }

    public function destroy(Account $account, AuditService $audit)
    {
        $audit->record('account.deleted', $account, $account->toArray());
        $account->delete();

        return response()->noContent();
    }
}
