<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Models\Customer;
use App\Models\Loan;
use App\Models\Transaction;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function __invoke()
    {
        return [
            'stats' => [
                'customers' => Customer::count(),
                'accounts' => Account::count(),
                'deposits' => Transaction::where('type', 'deposit')->sum('amount'),
                'loan_portfolio' => Loan::whereIn('status', ['pending', 'approved'])->sum('remaining_balance'),
            ],
            'cashflow' => Transaction::selectRaw('DATE(processed_at) as date')
                ->selectRaw("SUM(CASE WHEN type = 'deposit' THEN amount ELSE 0 END) as inflow")
                ->selectRaw("SUM(CASE WHEN type IN ('withdrawal','transfer') THEN amount ELSE 0 END) as outflow")
                ->groupBy('date')
                ->latest('date')
                ->limit(12)
                ->get()
                ->reverse()
                ->values(),
            'account_mix' => Account::select('type', DB::raw('COUNT(*) as total'))->groupBy('type')->get(),
            'recent_transactions' => Transaction::with('account.customer')->latest()->limit(8)->get(),
        ];
    }
}
