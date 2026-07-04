<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Loan;
use App\Services\AuditService;
use Illuminate\Http\Request;

class LoanController extends Controller
{
    public function index()
    {
        return Loan::with('customer:id,first_name,last_name,email')->latest()->paginate(20);
    }

    public function store(Request $request, AuditService $audit)
    {
        $data = $request->validate([
            'customer_id' => ['required', 'exists:customers,id'],
            'principal' => ['required', 'numeric', 'min:100'],
            'interest_rate' => ['required', 'numeric', 'min:0'],
            'term_months' => ['required', 'integer', 'min:1'],
            'status' => ['nullable', 'in:pending,approved,rejected,closed'],
            'starts_at' => ['nullable', 'date'],
        ]);

        $monthlyRate = ($data['interest_rate'] / 100) / 12;
        $payment = $monthlyRate > 0
            ? ($data['principal'] * $monthlyRate) / (1 - pow(1 + $monthlyRate, -$data['term_months']))
            : $data['principal'] / $data['term_months'];

        $loan = Loan::create($data + [
            'reference' => 'LN-'.now()->format('ymd').random_int(10000, 99999),
            'monthly_payment' => round($payment, 2),
            'remaining_balance' => $data['principal'],
            'approved_at' => ($data['status'] ?? 'pending') === 'approved' ? now() : null,
        ]);

        $audit->record('loan.created', $loan, [], $loan->toArray());

        return response()->json($loan->load('customer'), 201);
    }

    public function update(Request $request, Loan $loan, AuditService $audit)
    {
        $old = $loan->toArray();
        $data = $request->validate([
            'status' => ['sometimes', 'in:pending,approved,rejected,closed'],
            'remaining_balance' => ['sometimes', 'numeric', 'min:0'],
        ]);

        if (($data['status'] ?? null) === 'approved' && ! $loan->approved_at) {
            $data['approved_at'] = now();
        }

        $loan->update($data);
        $audit->record('loan.updated', $loan, $old, $loan->fresh()->toArray());

        return $loan->load('customer');
    }
}
