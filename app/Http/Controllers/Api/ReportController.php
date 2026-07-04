<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\Transaction;
use Barryvdh\DomPDF\Facade\Pdf;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReportController extends Controller
{
    public function transactionsPdf()
    {
        $transactions = Transaction::with(['account.customer', 'targetAccount'])->latest()->limit(200)->get();

        return Pdf::loadView('reports.transactions', compact('transactions'))
            ->download('banque-plus-transactions.pdf');
    }

    public function transactionsExcel(): StreamedResponse
    {
        $rows = Transaction::with('account.customer')->latest()->limit(1000)->get();

        return response()->streamDownload(function () use ($rows) {
            $out = fopen('php://output', 'w');
            fputcsv($out, ['Reference', 'Type', 'Client', 'Compte', 'Montant', 'Solde apres', 'Date']);
            foreach ($rows as $tx) {
                fputcsv($out, [
                    $tx->reference,
                    $tx->type,
                    trim(($tx->account->customer->first_name ?? '').' '.($tx->account->customer->last_name ?? '')),
                    $tx->account->account_number ?? '',
                    $tx->amount,
                    $tx->balance_after,
                    optional($tx->processed_at)->format('Y-m-d H:i'),
                ]);
            }
            fclose($out);
        }, 'banque-plus-transactions.csv', ['Content-Type' => 'text/csv']);
    }

    public function audit()
    {
        return AuditLog::latest()->paginate(50);
    }
}
