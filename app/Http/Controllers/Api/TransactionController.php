<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Models\Transaction;
use App\Services\AuditService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TransactionController extends Controller
{
    public function index()
    {
        return Transaction::with(['account.customer', 'targetAccount.customer'])
            ->latest()
            ->paginate(30);
    }

    public function deposit(Request $request, AuditService $audit)
    {
        $data = $this->operationData($request);

        return DB::transaction(function () use ($data, $audit) {
            $account = Account::lockForUpdate()->findOrFail($data['account_id']);
            $account->increment('balance', $data['amount']);

            return $this->transaction($account->fresh(), 'deposit', $data, $audit);
        });
    }

    public function withdraw(Request $request, AuditService $audit)
    {
        $data = $this->operationData($request);

        return DB::transaction(function () use ($data, $audit) {
            $account = Account::lockForUpdate()->findOrFail($data['account_id']);
            abort_if($account->balance < $data['amount'], 422, 'Solde insuffisant.');
            $account->decrement('balance', $data['amount']);

            return $this->transaction($account->fresh(), 'withdrawal', $data, $audit);
        });
    }

    public function transfer(Request $request, AuditService $audit)
    {
        $data = $request->validate([
            'account_id' => ['required', 'different:target_account_id', 'exists:accounts,id'],
            'target_account_id' => ['required', 'exists:accounts,id'],
            'amount' => ['required', 'numeric', 'min:1'],
            'description' => ['nullable', 'string', 'max:255'],
        ]);

        return DB::transaction(function () use ($data, $audit) {
            $source = Account::lockForUpdate()->findOrFail($data['account_id']);
            $target = Account::lockForUpdate()->findOrFail($data['target_account_id']);
            abort_if($source->balance < $data['amount'], 422, 'Solde insuffisant.');

            $source->decrement('balance', $data['amount']);
            $target->increment('balance', $data['amount']);
            $tx = $this->transaction($source->fresh(), 'transfer', $data, $audit, $target->id);

            $this->transaction($target->fresh(), 'deposit', [
                'amount' => $data['amount'],
                'description' => 'Virement recu '.$tx->reference,
            ], $audit, $source->id);

            return $tx->load(['account', 'targetAccount']);
        });
    }

    private function operationData(Request $request): array
    {
        return $request->validate([
            'account_id' => ['required', 'exists:accounts,id'],
            'amount' => ['required', 'numeric', 'min:1'],
            'description' => ['nullable', 'string', 'max:255'],
        ]);
    }

    private function transaction(Account $account, string $type, array $data, AuditService $audit, ?int $target = null): Transaction
    {
        $tx = Transaction::create([
            'account_id' => $account->id,
            'target_account_id' => $target,
            'user_id' => auth()->id(),
            'reference' => 'TX-'.now()->format('YmdHis').'-'.random_int(1000, 9999),
            'type' => $type,
            'amount' => $data['amount'],
            'fee' => 0,
            'balance_after' => $account->balance,
            'description' => $data['description'] ?? null,
            'status' => 'completed',
            'processed_at' => now(),
        ]);

        $audit->record('transaction.'.$type, $tx, [], $tx->toArray());

        return $tx;
    }
}
