<!doctype html>
<html lang="fr">
<head>
    <meta charset="utf-8">
    <style>
        body { font-family: DejaVu Sans, sans-serif; color: #0f172a; font-size: 12px; }
        h1 { font-size: 22px; margin-bottom: 4px; }
        table { width: 100%; border-collapse: collapse; margin-top: 18px; }
        th { background: #0f172a; color: #fff; text-align: left; }
        th, td { padding: 8px; border-bottom: 1px solid #e2e8f0; }
        .muted { color: #64748b; }
    </style>
</head>
<body>
    <h1>BANQUE+ Rapport des transactions</h1>
    <div class="muted">Genere le {{ now()->format('d/m/Y H:i') }}</div>
    <table>
        <thead>
            <tr><th>Reference</th><th>Type</th><th>Client</th><th>Compte</th><th>Montant</th><th>Date</th></tr>
        </thead>
        <tbody>
        @foreach($transactions as $transaction)
            <tr>
                <td>{{ $transaction->reference }}</td>
                <td>{{ $transaction->type }}</td>
                <td>{{ trim(($transaction->account->customer->first_name ?? '').' '.($transaction->account->customer->last_name ?? '')) }}</td>
                <td>{{ $transaction->account->account_number ?? '' }}</td>
                <td>{{ number_format($transaction->amount, 2) }}</td>
                <td>{{ optional($transaction->processed_at)->format('d/m/Y H:i') }}</td>
            </tr>
        @endforeach
        </tbody>
    </table>
</body>
</html>
